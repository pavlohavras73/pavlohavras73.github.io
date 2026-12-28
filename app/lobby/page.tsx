import { Hero } from "@/components/worlds/lobby/Hero";
import { ChannelWall } from "@/components/worlds/lobby/ChannelWall";
import { PursuitTime } from "@/components/worlds/lobby/PursuitTime";
import { SpriteRelight } from "@/components/worlds/lobby/SpriteRelight";
import { PartyRoom } from "@/components/worlds/lobby/PartyRoom";
import { Numbers } from "@/components/worlds/lobby/Numbers";

export default function LobbyPage() {
  return (
    <div className="relative">
      <Hero />
      <ChannelWall />
      <PursuitTime />
      <SpriteRelight />
      <PartyRoom />
      <Numbers />
    </div>
  );
}
