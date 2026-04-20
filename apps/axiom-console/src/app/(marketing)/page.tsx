'use client';

const Home = () => {
  return (
    <main
      className="min-h-screen p-12
      flex
      justify-end items-start
      md:justify-start md:items-end
      lg:justify-center lg:items-center
    "
    >
      <div
        className="
          w-[150px] h-[150px] bg-green-500
          md:w-[300px] md:h-[300px] md:bg-blue-500
          lg:w-[400px] lg:h-[400px] lg:bg-red-500
          transition-all duration-500 ease-in-out
        "
      ></div>
    </main>
  );
};

export default Home;
