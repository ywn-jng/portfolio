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
  const shuffled = [...objects];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }

  return shuffled.map(([id, label]) => {
    const x = (Math.random() - 0.5) * 16;
    const y = (Math.random() - 0.5) * 16;
    const rotation = (Math.random() - 0.5) * 30;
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
          {pieces.map(({ id, label, transform }) => (
            <button
              type="button"
              className="doljabi-piece"
              key={id}
              style={{ transform }}
              onClick={result ? undefined : () => setResult(
                id === "dildo" ? "you chose the wrong one" : "you chose the right one",
              )}
            >
              <img
                className={id === "dildo" ? "doljabi-blink" : undefined}
                src={`/media/what-could-you-be/dol-jabi/${id}.webp`}
                alt={label}
                draggable={false}
              />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
