import SantaGlobe from "@/components/santa_globe";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <main className="container mx-auto px-6 py-16 max-w-6xl">
        <header className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 tracking-widest">
            Santa Spotted
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto tracking-wider">
            Live tracking Santa's journey around the world
          </p>
        </header>

        <div className="mb-12">
          <SantaGlobe />
        </div>
        <footer className="text-center text-slate-500 text-sm">
          <p>Santa delivers on Christmas Eve night • Updates every 3 seconds</p>
        </footer>
      </main>
    </div>
  );
}
