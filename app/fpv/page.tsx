import { Hero } from "@/components/worlds/fpv/Hero";
import { Climb } from "@/components/worlds/fpv/Climb";
import { Build } from "@/components/worlds/fpv/Build";
import { Features, Pipeline, Status } from "@/components/worlds/fpv/Sections";
import { Tape } from "@/components/worlds/fpv/Kit";

export default function FpvPage() {
  return (
    <>
      <Hero />
      <Climb />
      <Build />
      <Pipeline />
      <Tape />
      <Features />
      <Status />
    </>
  );
}
