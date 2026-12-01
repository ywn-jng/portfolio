import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ArrowLeft from "../components/ArrowLeft";
import "./Doljabi.css";

export const doljabiPath = "/what-could-you-be/dol-jabi";

const objects = [
  ["apt", "Apartment"],
  ["barbie", "Barbie"],
  ["books", "Books"],
  ["bra", "Bra"],
  ["breastimplant", "Breast implant"],
  ["card", "Card"],
  ["carkey", "Car key"],
  ["chanelbag", "Chanel bag"],
  ["corset", "Corset"],
  ["cross", "Cross"],
  ["dildo", "Dildo"],
  ["dumbell", "Dumbbell"],
  ["gavel", "Gavel"],
  ["gradhat", "Graduation cap"],
  ["gun", "Gun"],
  ["hammer", "Hammer"],
  ["helmet", "Helmet"],
  ["jacket", "Jacket"],
  ["kippah", "Kippah"],
  ["lipstick", "Lipstick"],
  ["medal", "Medal"],
  ["mirror", "Mirror"],
  ["necktie", "Necktie"],
  ["portrait", "Portrait"],
  ["quran", "Quran"],
  ["ring", "Ring"],
  ["soccerball", "Football"],
  ["stethoscope", "Stethoscope"],
  ["toy", "Toy"],
  ["trophy", "Trophy"],
  ["watch", "Watch"],
] as const;

function placeObjects() {
  const shuffled: ((typeof objects)[number] | null)[] = [
    ...objects,
    ...Array<null>(40 - objects.length).fill(null),
  ];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }

  return shuffled.map((object) => {
    if (!object) return null;
    const [id, label] = object;
    const x = (Math.random() - 0.5) * 42;
    const y = (Math.random() - 0.5) * 58;
    const rotation = (Math.random() - 0.5) * 84;
    return { id, label, transform: `translate(${x}%, ${y}%) rotate(${rotation}deg)` };
  });
}

export default function Doljabi() {
  const [pieces, setPieces] = useState(placeObjects);
  const [result, setResult] = useState("");

  useEffect(() => {
    document.title = "Dol-jabi — Yewon Jang";
  }, []);

  function restart() {
    setPieces(placeObjects());
    setResult("");
  }

  return (
    <main className="project doljabi" onClick={result ? restart : undefined}>
      <div className="project-grid">
        <div className="project-info">
          <Link to="/what-could-you-be" className="nav-btn page-back-arrow" aria-label="Back to What Could You Be">
            <ArrowLeft />
          </Link>
          <h1>Choose whatever you want</h1>
          <div className="doljabi-result" role="status">
            {result && <button type="button" title="Play again">{result}</button>}
          </div>
        </div>
        <div className="doljabi-board">
          {pieces.map((piece, slot) => piece ? (
            <button
              type="button"
              className="doljabi-piece"
              key={piece.id}
              style={{ transform: piece.transform }}
              onClick={result ? undefined : () => setResult(
                piece.id === "dildo" ? "you chose the wrong one" : "you chose the right one",
              )}
            >
              <img
                className={piece.id === "dildo" ? "doljabi-blink" : undefined}
                src={`/media/what-could-you-be/dol-jabi/${piece.id}.webp?v=2`}
                alt={piece.label}
                draggable={false}
              />
            </button>
          ) : <div key={slot} aria-hidden="true" />)}
        </div>
      </div>
    </main>
  );
}
