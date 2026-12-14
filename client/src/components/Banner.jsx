import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import banner1 from "../assets/1000_F_310798434_Ew13oIegexu1dxSJ96ii5AJAUT4vFyTJ.jpg";
import banner2 from "../assets/Community Park Cleanup Day.png";
import banner3 from "../assets/Modern Office Cleaning Scene.png";

const slides = [
  {
    img: banner1,
    title: "Report Garbage Before It Piles Up",
    text: "Spot uncollected waste? Report it in seconds and help your area stay clean.",
  },
  {
    img: banner2,
    title: "Join Your Community Clean Drive",
    text: "Volunteers working together can transform streets, parks and public spaces.",
  },
  {
    img: banner3,
    title: "Small Actions, Sustainable Future",
    text: "Contribute to cleanup funding and track exactly where your support goes.",
  },
];

export default function Banner() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative h-[60vh] min-h-[380px] overflow-hidden bg-emerald-800">
      {slides.map((s, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === i ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <img src={s.img} alt={s.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 px-4 text-center text-white">
            <h1 className="max-w-3xl text-3xl font-bold md:text-5xl">{s.title}</h1>
            <p className="mt-3 max-w-xl md:text-lg">{s.text}</p>
            <Link to="/add-issue" className="btn mt-6">Report an Issue</Link>
          </div>
        </div>
      ))}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            className={`h-2.5 w-2.5 rounded-full ${idx === i ? "bg-emerald-400" : "bg-white/60"}`}
            aria-label={`slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}