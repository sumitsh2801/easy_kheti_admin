export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-500">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-[3px] border-[#F6F3E6]"></div>
        <div className="absolute inset-0 rounded-full border-[3px] border-[#1D3D33] border-t-transparent animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-[3px] border-[#F6F3E6]"></div>
        <div className="absolute inset-2 rounded-full border-[3px] border-[#D97925] border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
      </div>
      <p className="mt-4 text-[#1D3D33] font-serif font-bold text-sm tracking-widest uppercase animate-pulse">Loading...</p>
    </div>
  );
}
