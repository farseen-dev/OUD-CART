import { useEffect, useState } from "react";

export function CursorGlow() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event) => setPosition({ x: event.clientX, y: event.clientY });
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed z-20 hidden h-52 w-52 rounded-full bg-[#c6a15b]/10 blur-3xl lg:block"
      style={{
        transform: `translate(${position.x - 104}px, ${position.y - 104}px)`,
      }}
    />
  );
}
