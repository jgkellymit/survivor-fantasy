type Size = "sm" | "md" | "lg" | "xl";

// Warm, tribe-like colours for castaways without a photo
const TRIBE = ["#e85d04", "#0f766e", "#7c3aed", "#ca8a04", "#be123c", "#2563eb", "#15803d", "#c2410c"];
function hue(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TRIBE[h % TRIBE.length];
}

export function Avatar({ name, photo, lg, size }: { name: string; photo?: string | null; lg?: boolean; size?: Size }) {
  const sz = size ?? (lg ? "lg" : "md");
  const cls = `avatar ${sz}`;
  if (photo) return <img className={cls} src={photo} alt="" loading="lazy" />;
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return <span className={cls} style={{ background: hue(name) }} aria-hidden>{initials}</span>;
}

export function CastawayChip({ name, photo, out }: { name: string; photo?: string | null; out?: boolean }) {
  return (
    <span className={out ? "chip out" : "chip"} title={out ? `${name} (out)` : name}>
      <Avatar name={name} photo={photo} />
      {name}
      {out && <span className="snuffed" aria-label="out">🕯️</span>}
    </span>
  );
}

/** Bigger castaway tile for team displays: photo with name underneath; greyed with a snuffed torch when out. */
export function CastawayTile({ name, photo, out, rank }: { name: string; photo?: string | null; out?: boolean; rank?: number }) {
  return (
    <div className={out ? "tile out" : "tile"} title={out ? `${name} (out)` : name}>
      <div className="tile-pic">
        <Avatar name={name} photo={photo} size="lg" />
        {rank && <span className="tile-rank">{rank}</span>}
      </div>
      <span className="tile-name">{name.split(" ")[0]}</span>
    </div>
  );
}

/** Placeholder tiles for a team the viewer isn't allowed to see yet. */
export function HiddenTiles({ count = 3 }: { count?: number }) {
  return (
    <div className="tiles hidden-tiles" title="Hidden until the deadline">
      {Array.from({ length: count }, (_, i) => (
        <div className="tile" key={i}>
          <div className="tile-pic"><span className="avatar lg ghost" aria-hidden>?</span></div>
          <span className="tile-name ghost-name">hidden</span>
        </div>
      ))}
    </div>
  );
}

/** Small face + name for a weekly pick. */
export function PickBadge({ name, photo, hidden, none }: { name?: string; photo?: string | null; hidden?: boolean; none?: boolean }) {
  if (hidden) return <span className="pickbadge ghost-pick"><span className="avatar md ghost" aria-hidden>?</span> hidden</span>;
  if (none || !name) return <span className="pickbadge muted">no pick yet</span>;
  return <span className="pickbadge"><Avatar name={name} photo={photo} /> {name}</span>;
}

type Cast = { name: string; photo?: string | null };

/**
 * A player's 3-castaway tribe. When they've swapped, the swapped slot shows the dropped
 * castaway (faded, blue "swapped" ring) → the new castaway, grouped in one pill labelled
 * with the swap week, so every team view tells the same story.
 */
export function TeamTiles({ team, swap, swapWeek, lookup, isOut }: {
  team: string[];
  swap?: { drop: string; add: string } | null;
  swapWeek: number;
  lookup: (id: string) => Cast | undefined;
  isOut: (id: string) => boolean;
}) {
  const tile = (id: string, rank?: number) => {
    const c = lookup(id);
    return <CastawayTile key={id} name={c?.name ?? "?"} photo={c?.photo} out={isOut(id)} rank={rank} />;
  };
  return (
    <div className="tiles">
      {team.map((id, i) => {
        if (!swap || id !== swap.drop) return tile(id, i + 1);
        const dropped = lookup(id);
        return (
          <div className="swapgroup" key={id} title={`Swapped ${dropped?.name ?? "?"} for ${lookup(swap.add)?.name ?? "?"} from Week ${swapWeek}`}>
            <div className="tile swapped" aria-label={`${dropped?.name ?? "?"} (swapped out)`}>
              <div className="tile-pic"><Avatar name={dropped?.name ?? "?"} photo={dropped?.photo} size="lg" /></div>
              <span className="tile-name">{(dropped?.name ?? "?").split(" ")[0]}</span>
            </div>
            <div className="swap-arrow" aria-hidden><span>→</span><span className="swap-wk">W{swapWeek}</span></div>
            {tile(swap.add, i + 1)}
          </div>
        );
      })}
    </div>
  );
}
