"use client";
import { useEffect, useId, useRef, useState } from "react";
import { lobby } from "@/content";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import s from "./lobby.module.css";

type PlugState = "connected" | "dropped" | "syncing" | "restored";

type TableSeat = {
  id: string;
  label: string;
  bot: boolean;
  target?: boolean;
  x: number;
  side: "top" | "bottom";
};

const SEATS: TableSeat[] = [
  { id: "you", label: lobby.room.players[0], bot: false, x: 290, side: "top" },
  { id: "oleh", label: lobby.room.players[1], bot: false, x: 460, side: "top" },
  { id: "ira", label: lobby.room.players[3], bot: false, x: 630, side: "top" },
  { id: "mila", label: lobby.room.players[2], bot: false, target: true, x: 290, side: "bottom" },
  { id: "bot1", label: lobby.room.bots[0], bot: true, x: 460, side: "bottom" },
  { id: "bot2", label: lobby.room.bots[1], bot: true, x: 630, side: "bottom" },
];

const COMMUNITY_CARDS = [
  { rank: "A", suit: "♠", red: false, x: 356 },
  { rank: "K", suit: "♦", red: true, x: 410 },
  { rank: "9", suit: "♠", red: false, x: 464 },
  { rank: "4", suit: "♣", red: false, x: 518 },
];

/**
 * "The room": top-down table with six seats around it and cards in play.
 * Pulling Mila's plug turns her light out while her seat stays marked and her cards
 * stay on the table — no bot takes her seat. Plugging back in returns her to the same hand.
 */
export function PartyRoom() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glowGradId = `${uid}-phone-glow`;
  const signalGradId = `${uid}-phone-signal`;
  const [plug, setPlug] = useState<PlugState>("connected");
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const togglePlug = () => {
    window.clearTimeout(timerRef.current);
    if (plug === "connected" || plug === "restored") {
      setPlug("dropped");
      return;
    }
    if (plug === "dropped") {
      if (prefersReducedMotion()) {
        setPlug("restored");
        return;
      }
      setPlug("syncing");
      timerRef.current = window.setTimeout(() => {
        setPlug("restored");
      }, 550);
    }
  };

  const dropped = plug === "dropped";
  const syncing = plug === "syncing";
  const restored = plug === "restored";

  const statusLine = dropped
    ? `${lobby.room.plugPlayer} is offline — seat held, no bot takes it, Q♥ Q♣ still in play.`
    : syncing
      ? `Reconnecting ${lobby.room.plugPlayer} to room ${lobby.room.code}...`
      : restored
        ? `${lobby.room.plugPlayer} is back in the same seat with Q♥ Q♣.`
        : `Room ${lobby.room.code} — 4 players, 2 bots in empty seats.`;

  const btnLabel = dropped
    ? lobby.room.actions.restore
    : syncing
      ? lobby.room.actions.syncing
      : lobby.room.actions.pull;

  return (
    <section className={s.roomSection} aria-labelledby="room-h">
      <div className={s.roomScene}>
        <div className={s.roomHead}>
          <h2 id="room-h" className={s.roomTitle}>
            {lobby.room.title}
          </h2>
          <p className={s.roomLead}>{lobby.room.lead}</p>
        </div>

        {/* Top-down game table with 6 seats, phones in hands, and plug button inside the scene */}
        <div className={s.roomStage} data-plug={plug}>
          <svg
            viewBox="120 4 680 480"
            role="img"
            aria-label={statusLine}
            className={s.roomSvg}
          >
            <defs>
              <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f0ece2" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#f0ece2" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#f0ece2" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={signalGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff5630" stopOpacity="0.55" />
                <stop offset="60%" stopColor="#ff5630" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#ff5630" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Table surface (top-down racetrack silhouette) */}
            <rect x="140" y="132" width="640" height="224" rx="112" className={s.tblOuter} />
            <rect x="158" y="150" width="604" height="188" rx="94" className={s.tblInner} />

            {/* Room code stamped in felt */}
            <text x="460" y="190" textAnchor="middle" className={s.tblCode}>
              ROOM {lobby.room.code}
            </text>

            {/* Community cards in the middle of the table */}
            <g aria-hidden="true">
              {COMMUNITY_CARDS.map((card) => (
                <g key={card.rank + card.suit} transform={`translate(${card.x} 206)`}>
                  <rect width="46" height="66" rx="4" className={s.cardFace} />
                  <text
                    x="23"
                    y="32"
                    textAnchor="middle"
                    className={card.red ? s.cardRankRed : s.cardRank}
                  >
                    {card.rank}
                  </text>
                  <text
                    x="23"
                    y="54"
                    textAnchor="middle"
                    className={card.red ? s.cardSuitRed : s.cardSuit}
                  >
                    {card.suit}
                  </text>
                </g>
              ))}
            </g>

            {/* Six seats around the table */}
            {SEATS.map((seat) => {
              const isTop = seat.side === "top";
              const personY = isTop ? 86 : 402;
              const labelY = isTop ? 34 : 466;
              const cardY = isTop ? 162 : 294;
              const isMila = Boolean(seat.target);
              const milaOut = isMila && dropped;
              const milaSync = isMila && syncing;
              const milaBack = isMila && restored;
              const phoneLit = !seat.bot && !milaOut;

              return (
                <g key={seat.id}>
                  {/* Seat marker ring on the floor */}
                  <circle
                    cx={seat.x}
                    cy={personY}
                    r={isMila ? 40 : 34}
                    className={
                      milaOut
                        ? s.seatRingHeld
                        : milaSync || milaBack
                          ? s.seatRingSignal
                          : seat.bot
                            ? s.seatRingBot
                            : s.seatRing
                    }
                  />

                  {/* Top-down seated figure facing the table: shoulders, arms, hands on table edge, phone, head */}
                  <g
                    transform={`translate(${seat.x} ${personY}) scale(1 ${isTop ? 1 : -1})`}
                    className={s.seatFigure}
                  >
                    {/* Body: shoulders, arms reaching to table rail, hands & head */}
                    <g
                      className={
                        milaOut
                          ? s.personOut
                          : seat.bot
                            ? s.personBot
                            : s.personLive
                      }
                    >
                      {/* Forearms reaching toward the table edge */}
                      <path
                        d="M -25 2 C -26 16, -21 30, -12 41"
                        className={s.personArm}
                      />
                      <path
                        d="M 25 2 C 26 16, 21 30, 12 41"
                        className={s.personArm}
                      />
                      {/* Shoulders / torso */}
                      <path
                        d="M -29 -2 C -29 -14, -17 -18, 0 -18 C 17 -18, 29 -14, 29 -2 L 25 9 C 19 12, 12 12, 8 10 L -8 10 C -12 12, -19 12, -25 9 Z"
                        className={s.personShoulders}
                      />
                      {/* Head (clearly distinct from shoulders, facing toward the table) */}
                      <circle cx="0" cy="-2" r="12" className={s.personHead} />
                      <path d="M -6 5 Q 0 9 6 5" className={s.personBrow} />
                      {/* Hands resting on the table edge gripping the phone */}
                      <ellipse cx="-11" cy="44" rx="5.2" ry="4.2" className={s.personHand} />
                      <ellipse cx="11" cy="44" rx="5.2" ry="4.2" className={s.personHand} />
                    </g>

                    {/* Phone in the hands on the table edge (plug pull darkens the phone FIRST) */}
                    <g className={s.phoneGroup}>
                      {!seat.bot ? (
                        <ellipse
                          cx="0"
                          cy="45"
                          rx="22"
                          ry="19"
                          fill={milaSync ? `url(#${signalGradId})` : `url(#${glowGradId})`}
                          className={phoneLit ? s.phoneGlowOn : s.phoneGlowOff}
                        />
                      ) : null}
                      <rect
                        x="-9"
                        y="33"
                        width="18"
                        height="24"
                        rx="3"
                        className={seat.bot ? s.phoneBodyBot : s.phoneBody}
                      />
                      <rect
                        x="-7"
                        y="36"
                        width="14"
                        height="18"
                        rx="1.5"
                        className={
                          seat.bot
                            ? s.phoneScreenBot
                            : milaOut
                              ? s.phoneScreenOff
                              : milaSync
                                ? s.phoneScreenSync
                                : s.phoneScreenOn
                        }
                      />
                      {/* Subtle UI bars on lit human phone screens */}
                      {phoneLit && !milaSync ? (
                        <>
                          <rect x="-4.5" y="39" width="9" height="2" rx="0.8" className={s.phoneUiBar} />
                          <rect x="-4.5" y="43" width="6" height="2" rx="0.8" className={s.phoneUiBar} />
                        </>
                      ) : null}
                    </g>
                  </g>

                  {/* Status light next to the seat */}
                  <circle
                    cx={seat.x + 40}
                    cy={isTop ? personY - 12 : personY + 12}
                    r="5"
                    className={
                      milaOut
                        ? s.lightOff
                        : milaSync
                          ? s.lightSignal
                          : seat.bot
                            ? s.lightBot
                            : s.lightOn
                    }
                  />

                  {/* Player / bot name */}
                  <text
                    x={seat.x}
                    y={labelY}
                    textAnchor="middle"
                    className={milaOut ? s.seatNameSignal : seat.bot ? s.seatNameBot : s.seatName}
                  >
                    {seat.label.toUpperCase()}
                  </text>

                  {/* Held-seat stamp when Mila's plug is pulled (no bot takes it) */}
                  {milaOut ? (
                    <text x={seat.x} y={personY + 5} textAnchor="middle" className={s.seatHeldStamp}>
                      HELD · NO BOT
                    </text>
                  ) : null}

                  {/* Hole cards in play at each seat */}
                  {isMila ? (
                    <g
                      transform={`translate(${seat.x - 32} ${cardY - 2})`}
                      className={milaOut || milaBack ? s.milaCardsHeld : undefined}
                    >
                      <rect
                        x="0"
                        y="0"
                        width="30"
                        height="40"
                        rx="3"
                        className={milaOut ? s.cardFaceHeld : s.cardFace}
                      />
                      <text x="15" y="18" textAnchor="middle" className={s.cardRankSmRed}>
                        Q
                      </text>
                      <text x="15" y="33" textAnchor="middle" className={s.cardSuitSmRed}>
                        ♥
                      </text>
                      <rect
                        x="34"
                        y="0"
                        width="30"
                        height="40"
                        rx="3"
                        className={milaOut ? s.cardFaceHeld : s.cardFace}
                      />
                      <text x="49" y="18" textAnchor="middle" className={s.cardRankSm}>
                        Q
                      </text>
                      <text x="49" y="33" textAnchor="middle" className={s.cardSuitSm}>
                        ♣
                      </text>
                    </g>
                  ) : (
                    <g transform={`translate(${seat.x - 24} ${cardY})`} aria-hidden="true">
                      <rect
                        x="0"
                        y="0"
                        width="22"
                        height="30"
                        rx="2"
                        className={seat.bot ? s.cardBackBot : s.cardBack}
                      />
                      <rect
                        x="26"
                        y="0"
                        width="22"
                        height="30"
                        rx="2"
                        className={seat.bot ? s.cardBackBot : s.cardBack}
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Plug control & live status inside the scene */}
          <div className={s.roomControls}>
            <button
              type="button"
              className={s.plugBtn}
              data-dropped={dropped ? "1" : ""}
              disabled={syncing}
              onClick={togglePlug}
            >
              <span className={s.plugDot} aria-hidden="true" />
              <span>{btnLabel}</span>
            </button>

            <p className={s.roomStatus} aria-live="polite">
              {statusLine}
            </p>
          </div>
        </div>
      </div>

      {/* Terse engineering facts */}
      <dl className={s.roomFacts}>
        {lobby.room.facts.map((fact) => (
          <div key={fact.title} className={s.roomFact}>
            <dt>{fact.title}</dt>
            <dd>{fact.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
