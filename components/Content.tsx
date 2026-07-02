"use client";

import Image from "next/image";
import { X } from "lucide-react";
import React, { useEffect, useState } from "react";

type Movie = {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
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
  trailerUrl: string | null;
  trailerEmbedUrl: string | null;
};

type MovieResponse = {
  movies: Movie[];
  totalResults: number;
  message?: string;
};

type ContentProps = {
  query: string;
};

const Content = ({ query }: ContentProps) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("");
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function getMovies() {
      setStatus("loading");
      setMessage("");

      try {
        setTrailerMovie(null);
        const response = await fetch(
          `/api/movies?query=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as
          | MovieResponse
          | { error: string };
        console.log("Data:", data);

        if (!response.ok || "error" in data) {
          throw new Error("error" in data ? data.error : "Movie search failed");
        }

        setMovies(data.movies);
        setActiveIndex(0);
        setMessage(data.message ?? "");
        setStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setMovies([]);
        setMessage(
          error instanceof Error ? error.message : "Movie search failed",
        );
        setStatus("error");
      }
    }

    getMovies();

    return () => controller.abort();
  }, [query]);

  useEffect(() => {
    if (status !== "ready" || movies.length < 2 || trailerMovie) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) =>
        currentIndex === movies.length - 1 ? 0 : currentIndex + 1,
      );
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [movies.length, status, trailerMovie]);

  useEffect(() => {
    if (!trailerMovie) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setTrailerMovie(null);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [trailerMovie]);

  const featuredMovie = movies[activeIndex];
  const visibleMovies = movies.length
    ? Array.from({ length: Math.min(4, movies.length) }, (_, index) => {
        const movieIndex = (activeIndex + index) % movies.length;

        return {
          movie: movies[movieIndex],
          movieIndex,
        };
      })
    : [];
  return (
    <>
      <div className="mt-10 ml-10 flex min-h-120  mx-15 overflow-hidden rounded-2xl bg-black ">
        <div className="flex-1 p-10">
          <div className="text-3xl font-bold">
            {featuredMovie?.Title ?? "Movie Search"}
          </div>
          <div className="text-[12px] font-bold text-[#6A6A6A]">
            {status === "loading" && "Loading movies..."}
            {status === "error" && message}
            {status === "ready" &&
              (featuredMovie
                ? `${featuredMovie.Year} - ${featuredMovie.Type}`
                : message || "No movies found")}
          </div>
          {featuredMovie && (
            <>
              <div className="mt-4 flex flex-wrap gap-3 text-[12px] font-semibold text-[#9A9A9A]">
                {featuredMovie.Rated !== "N/A" && (
                  <span>{featuredMovie.Rated}</span>
                )}
                {featuredMovie.Runtime !== "N/A" && (
                  <span>{featuredMovie.Runtime}</span>
                )}
                {featuredMovie.Genre !== "N/A" && (
                  <span>{featuredMovie.Genre}</span>
                )}
                {featuredMovie.imdbRating !== "N/A" && (
                  <span>IMDb {featuredMovie.imdbRating}</span>
                )}
              </div>
              <div className="min-h-50">
                {featuredMovie.Plot !== "N/A" && (
                  <p className="mt-4 max-w-2xl  text-sm leading-6 text-[#CFCFCF]">
                    {featuredMovie.Plot}
                  </p>
                )}
                {featuredMovie.Actors !== "N/A" && (
                  <div className="mt-4 text-[12px] text-[#8C8C8C]">
                    Cast: {featuredMovie.Actors}
                  </div>
                )}
              </div>
            </>
          )}
          <div className="mt-4 flex items-center gap-4">
            <Image src="/USA.svg" width={24} height={16} alt="" />
            {featuredMovie?.Language && featuredMovie.Language !== "N/A"
              ? featuredMovie.Language
              : "English"}
          </div>
          <div className="flex justify-start mt-5">
            <button
              type="button"
              disabled={!featuredMovie}
              onClick={() => featuredMovie && setTrailerMovie(featuredMovie)}
              className="px-8 py-3 bg-[#FF0000] text-white text-2xl rounded-2xl cursor-pointer shadow-[1px_1px_14px_0px_rgba(255,0,0,1)] hover:shadow-[1px_1px_20px_0px_rgba(255,0,0,1)] transition-shadow duration-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              Watch
            </button>
          </div>
        </div>

        {featuredMovie?.Poster && featuredMovie.Poster !== "N/A" && (
          <Image
            className="rounded-r-2xl object-cover"
            width={300}
            height={270}
            src={featuredMovie.Poster}
            alt={featuredMovie.Title}
          />
        )}
      </div>

      <div className="mt-5 ml-10 flex max-w-11/12 items-center justify-between">
        <div className="flex gap-5">
          <span className="font-semibold">Movies</span>
          <span className="text-[#343434]">Tv Show</span>
        </div>
      </div>

      <div className="mt-5 ml-10 max-w-12/12 overflow-hidden">
        <div className="flex gap-5">
          {visibleMovies.map(({ movie, movieIndex }) => (
            <button
              type="button"
              onClick={() => setActiveIndex(movieIndex)}
              key={`${movie.imdbID}-${movieIndex}`}
              className={`flex min-h-35 w-60 shrink-0 gap-3 rounded-2xl p-4 text-left ${
                movieIndex === activeIndex
                  ? "bg-[#343434] hover:bg-[#042B5B]"
                  : "bg-[#343434] hover:bg-[#042B5B]"
              }`}
            >
              <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-black">
                {movie.Poster !== "N/A" && (
                  <Image
                    src={movie.Poster}
                    alt={movie.Title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
              <div>
                <div className="font-semibold">{movie.Title}</div>
                <div className="text-[14px] text-[#656565]">
                  {movie.Year} - {movie.Type}
                </div>
                {movie.imdbRating !== "N/A" && (
                  <div className="mt-2 text-[12px] text-[#A0A0A0]">
                    IMDb {movie.imdbRating}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
      {trailerMovie && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-5 py-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trailer-title"
          onClick={() => setTrailerMovie(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl bg-[#111111] shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <h2 id="trailer-title" className="text-xl font-bold text-white">
                  {trailerMovie.Title}
                </h2>
                <p className="text-sm text-[#8C8C8C]">
                  {trailerMovie.Year} official trailer
                </p>
              </div>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full bg-[#252525] text-white transition-colors hover:bg-[#3A3A3A]"
                aria-label="Close trailer"
                onClick={() => setTrailerMovie(null)}
              >
                <X size={22} />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {trailerMovie.trailerEmbedUrl ? (
                <iframe
                  className="h-full w-full"
                  src={trailerMovie.trailerEmbedUrl}
                  title={`${trailerMovie.Title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="grid h-full place-items-center px-6 text-center text-[#CFCFCF]">
                  No trailer link was found for this movie.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default Content;
