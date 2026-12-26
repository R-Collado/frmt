import { useState } from "react";
import { euros } from "../catalogue/price";
import styles from "./Roll.module.css";

// Keep the accessible value current even when a second click interrupts the roll.
export function Roll({ value, money = false }: { value: number; money?: boolean }) {
  const [pair, setPair] = useState({ from:value, to:value });
  if (pair.to !== value) setPair({ from:pair.to, to:value });
  const format = money ? euros : String;
  return <bdi className={styles.roll} data-money={money} data-down={value < pair.from}>
    {pair.from !== value && <i key={"old"+value} aria-hidden="true" data-previous={format(pair.from)} />}
    <i key={value}>{format(value)}</i>
  </bdi>;
}
