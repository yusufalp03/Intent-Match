import { Show } from "@clerk/react";
import { Redirect, Link } from "wouter";
import { Button } from "@/components/ui/button";

export function Home() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/discover" />
      </Show>
      <Show when="signed-out">
        <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background px-6">
          <div className="max-w-md w-full text-center space-y-8">
            <div className="flex justify-center">
              <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Heartfelt" className="w-24 h-24" />
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-serif text-foreground">Heartfelt</h1>
              <p className="text-lg text-muted-foreground">
                A quiet place for intentional connection.
                <br />No swiping games. Just serious intent.
              </p>
            </div>
            <div className="space-y-4 pt-8">
              <Link href="/sign-up">
                <Button className="w-full text-lg h-14 rounded-full" size="lg">Join Heartfelt</Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline" className="w-full text-lg h-14 rounded-full" size="lg">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
