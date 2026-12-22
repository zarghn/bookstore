"use client";

import { useStore } from "@/lib/store";
import { BookmarkIcon } from "./Icons";

interface Props {
  id: number;
  title: string;
  className?: string;
}

/** Bookmark toggle used on cards and in the dossier. */
export default function SaveButton({ id, title, className = "" }: Props) {
  const { state, dispatch } = useStore();
  const on = state.saved.includes(id);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? "Remove" : "Save"} ${title} ${on ? "from" : "to"} dossiers`}
      onClick={(e) => {
        e.stopPropagation();
        dispatch({ type: "toggleSave", id });
      }}
      className={`grid h-12 w-12 place-items-center ${className}`}
    >
      <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-[rgba(8,2,3,.62)] backdrop-blur-md">
        <BookmarkIcon
          size={17}
          fill={on ? "#ffae2b" : "none"}
          stroke={on ? "#ffae2b" : "#f0e2ce"}
        />
      </span>
    </button>
  );
}
