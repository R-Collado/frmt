const paths = {
  accessories: "M2 8l10-6 10 6-10 6zM6 11l-4 4 10 6 10-6-4-4",
  bag: "M3 7h18v15H3zM8 8V5a4 4 0 0 1 8 0v3",
  tableware: "M2 5h15v14H2zM17 7h3q5 5 0 9h-3",
  living: "M5 11V5h14v6M2 10h3v4h14v-4h3v9H2zM5 19v3m14-3v3",
  organisation: "M3 4h18v16H3zM3 12h18M10 8h4m-4 8h4",
  search: "M15 15l7 7",
  shop: "M1 3h3l3 13h13l2-9H5M8 20h3m6 0h3",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      {name === "search" && <circle cx="10" cy="10" r="7" />}
      <path d={paths[name]} />
    </svg>
  );
}
