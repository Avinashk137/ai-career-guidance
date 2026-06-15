// Explore Career Button Scroll

const exploreBtn =
  document.getElementById("exploreBtn");

if (exploreBtn) {
  exploreBtn.addEventListener(
    "click",
    () => {

      document
        .getElementById("courses")
        .scrollIntoView({
          behavior: "smooth"
        });

    }
  );
}