export const alignTo = (x: number, y: number) => {
  const left = ((x + 1) / 2) * 100
  const top = ((y + 1) / 2) * 100
  return { left: `${left}%`, top: `${top}%`, origin: `translate(${-left}%, ${-top}%)` }
}
