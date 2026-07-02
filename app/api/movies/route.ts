import {
  API_KEY,
  TMDB_API_KEY,
  TMDB_API_READ_ACCESS_TOKEN,
} from "@/config/constants";

const OMDB_SEARCH_URL = "https://www.omdbapi.com/";
const TMDB_API_URL = "https://api.themoviedb.org/3";

type OmdbSearchMovie = {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
};

type OmdbMovieDetails = OmdbSearchMovie & {
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: "True";
};

type MovieWithTrailer = OmdbMovieDetails & {
  trailerUrl: string | null;
  trailerEmbedUrl: string | null;
};

type OmdbSearchResponse =
  | {
      Response: "True";
      Search: OmdbSearchMovie[];
      totalResults: string;
    }
  | {
      Response: "False";
      Error: string;
    };

type OmdbDetailsResponse =
  | OmdbMovieDetails
  | {
      Response: "False";
      Error: string;
    };

type TmdbFindResponse = {
  movie_results: {
    id: number;
  }[];
};

type TmdbVideo = {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
};

type TmdbVideosResponse = {
  results: TmdbVideo[];
};

function getTmdbHeaders() {
  return TMDB_API_READ_ACCESS_TOKEN
    ? { Authorization: `Bearer ${TMDB_API_READ_ACCESS_TOKEN}` }
    : undefined;
}

function addTmdbApiKey(url: URL) {
  if (!TMDB_API_READ_ACCESS_TOKEN) {
    url.searchParams.set("api_key", TMDB_API_KEY);
  }
}

async function fetchTmdb<T>(
  path: string,
  searchParams?: Record<string, string>,
) {
  const url = new URL(`${TMDB_API_URL}${path}`);

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  addTmdbApiKey(url);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: getTmdbHeaders(),
    });

    console.log("TMDB response:", {
      path,
      status: response.status,
      ok: response.ok,
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as T;

    console.log("TMDB data:", {
      path,
      data,
    });

    return data;
  } catch (error) {
    console.error("TMDB fetch failed:", error);
    return null;
  }
}

function getBestTrailer(videos: TmdbVideo[]) {
  const youtubeVideos = videos.filter((video) => video.site === "YouTube");

  return (
    youtubeVideos.find(
      (video) => video.type === "Trailer" && video.official,
    ) ??
    youtubeVideos.find((video) => video.type === "Trailer") ??
    youtubeVideos.find((video) => video.type === "Teaser") ??
    youtubeVideos[0] ??
    null
  );
}

async function getMovieTrailer(
  imdbID: string,
): Promise<Pick<MovieWithTrailer, "trailerUrl" | "trailerEmbedUrl">> {
  const findData = await fetchTmdb<TmdbFindResponse>(`/find/${imdbID}`, {
    external_source: "imdb_id",
  });
  const tmdbMovieId = findData?.movie_results[0]?.id;

  if (!tmdbMovieId) {
    return {
      trailerUrl: null,
      trailerEmbedUrl: null,
    };
  }

  const videosData = await fetchTmdb<TmdbVideosResponse>(
    `/movie/${tmdbMovieId}/videos`,
  );
  const trailer = getBestTrailer(videosData?.results ?? []);

  if (!trailer) {
    return {
      trailerUrl: null,
      trailerEmbedUrl: null,
    };
  }

  return {
    trailerUrl: `https://www.youtube.com/watch?v=${trailer.key}`,
    trailerEmbedUrl: `https://www.youtube.com/embed/${trailer.key}?autoplay=1`,
  };
}

async function getMovieDetails(
  imdbID: string,
): Promise<MovieWithTrailer | null> {
  const omdbUrl = new URL(OMDB_SEARCH_URL);
  omdbUrl.searchParams.set("i", imdbID);
  omdbUrl.searchParams.set("plot", "full");
  omdbUrl.searchParams.set("apikey", API_KEY);

  const response = await fetch(omdbUrl, { cache: "no-store" });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as OmdbDetailsResponse;

  if (data.Response !== "True") {
    return null;
  }

  const trailer = await getMovieTrailer(imdbID);

  return {
    ...data,
    ...trailer,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();

  if (!query) {
    return Response.json(
      { error: "Add a movie name with ?query=movie-name" },
      { status: 400 },
    );
  }

  const omdbUrl = new URL(OMDB_SEARCH_URL);
  omdbUrl.searchParams.set("s", query);
  omdbUrl.searchParams.set("apikey", API_KEY);

  const response = await fetch(omdbUrl, { cache: "no-store" });

  if (!response.ok) {
    return Response.json(
      { error: "Movie search is unavailable right now" },
      { status: 502 },
    );
  }

  const data = (await response.json()) as OmdbSearchResponse;

  if (data.Response === "False") {
    return Response.json({
      movies: [],
      totalResults: 0,
      message: data.Error,
    });
  }

  const movies = await Promise.all(
    data.Search.map((movie) => getMovieDetails(movie.imdbID)),
  );

  const moviesWithDetails = movies.filter(
    (movie): movie is MovieWithTrailer => Boolean(movie),
  );

  console.log(
    "Movies API response:",
    moviesWithDetails.map((movie) => ({
      title: movie.Title,
      imdbID: movie.imdbID,
      trailerUrl: movie.trailerUrl,
      trailerEmbedUrl: movie.trailerEmbedUrl,
    })),
  );

  return Response.json({
    movies: moviesWithDetails,
    totalResults: Number(data.totalResults),
  });
}
