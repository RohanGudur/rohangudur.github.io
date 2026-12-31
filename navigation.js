if (location.hash === "#blogs") {
  location.replace("blogs.html");
}

const valleyFrame = document.querySelector(".valley-embed iframe");

if (valleyFrame) {
  let resizeObserver;

  function fitValleyFrame() {
    const demo = valleyFrame.contentDocument?.querySelector("main");
    if (!demo) return;

    const updateHeight = () => {
      valleyFrame.height = Math.ceil(demo.getBoundingClientRect().height);
    };

    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(demo);
    updateHeight();
  }

  function startValleyAudio() {
    valleyFrame.contentWindow?.unlockValleyAudio?.();
  }

  document.addEventListener("click", startValleyAudio, true);
  document.addEventListener("keydown", startValleyAudio, true);

  valleyFrame.addEventListener("load", fitValleyFrame);
  if (valleyFrame.contentDocument?.readyState === "complete") fitValleyFrame();
}
