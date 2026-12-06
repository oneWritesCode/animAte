import Link from "next/link";
import React from "react";
import { GitHubIcon, XIcon } from "../icons";

const PlaygroundFooter = () => {
  return (
    <div className="pb-2">
      <div className="flex items-center justify-center gap-2">
        <p className="font-medium text-sm">follow us on social media</p>
        <Link href="https://x.com/triorDeep" className="mt-0.25">
          <XIcon />
        </Link>
        <Link href="https://github.com/onewritecode" className="mb-0.25">
          <GitHubIcon className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
};

export default PlaygroundFooter;
