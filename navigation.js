if (location.hash === "#blogs") {
  location.replace("blogs.html");
}

const valleyFrame = document.querySelector(".valley-embed iframe");

if (valleyFrame) {
  let resizeObserver;

  function fitValleyFrame() {
    const demo = valleyFrame.contentDocument?.querySelector("main");
    if (!demo) return;

    // The standalone demo uses viewport-relative margins. Remove them inside the frame.
    demo.style.marginBlock = "0";
    const updateHeight = () => {
      valleyFrame.height = Math.ceil(demo.getBoundingClientRect().height);
    };

    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(demo);
    updateHeight();
  }

  valleyFrame.addEventListener("load", fitValleyFrame);
  if (valleyFrame.contentDocument?.readyState === "complete") fitValleyFrame();
}
