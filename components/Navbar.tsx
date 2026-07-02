"use client";

import {
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Menu,
  MessageCircleMore,
  Search,
} from "lucide-react";
import React, { FormEvent, useState } from "react";
import Content from "./Content";

const Navbar = () => {
  const [searchText, setSearchText] = useState("avengers");
  const [movieQuery, setMovieQuery] = useState("avengers");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextQuery = searchText.trim();

    if (nextQuery) {
      setMovieQuery(nextQuery);
    }
  }

  return (
    <>
      <div className="flex w-full flex-col">
        <div className="flex w-full min-w-3xl items-center justify-between self-start pt-10">
          <div className="flex">
            <ChevronLeft
              size={25}
              className="ml-10 text-gray-500 hover:text-white"
            />
            <ChevronRight size={25} className="text-gray-500 hover:text-white" />
          </div>
          <form
            onSubmit={handleSearch}
            className="flex gap-3 rounded-[9px] bg-[#272727] px-3 py-1"
          >
            <Search />
            <input
              className="outline-0"
              placeholder="search movies"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </form>
          <div className="flex gap-5">
            <MessageCircleMore />
            <CircleUserRound />
            <Menu strokeWidth={3} />
          </div>
        </div>
        <Content query={movieQuery} />
      </div>
    </>
  );
};

export default Navbar;
