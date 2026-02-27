"use client";

import { signIn } from "next-auth/react";
import { Button } from "./ui/button";
import { ArrowRight } from "lucide-react";

export function SignInButton() {
  return (
    <Button
      size="lg"
      className="group animate-pulse-glow"
      onClick={() =>
        signIn("credentials", {
          email: "demo@asiya.dev",
          name: "Demo Student",
          callbackUrl: "/quiz",
        })
      }
    >
      Get Started (Demo)
      <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
    </Button>
  );
}
