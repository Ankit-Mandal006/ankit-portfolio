export default function BackgroundGlow() {
  return (
    <>
      <div
        className="
          fixed
          top-[-160px]
          md:top-[-300px]
          left-1/2
          -translate-x-1/2

          w-[380px]
          h-[380px]
          md:w-[900px]
          md:h-[900px]

          rounded-full

          bg-cyan-500/10

          blur-[100px]
          md:blur-[180px]

          pointer-events-none
          -z-10
        "
      />

      <div
        className="
          fixed
          bottom-[-120px]
          right-[-120px]
          md:bottom-[-200px]
          md:right-[-200px]

          w-[320px]
          h-[320px]
          md:w-[700px]
          md:h-[700px]

          rounded-full

          bg-amber-500/5

          blur-[120px]
          md:blur-[200px]

          pointer-events-none
          -z-10
        "
      />
    </>
  );
}
