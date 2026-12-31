// Everything that must be settled before launch is here. tools/preflight.py reads this file and lists what is missing.
window.FOREVER_BEAR = {
  intakeEndpoint: "",        // https address that receives a request as JSON. Empty: the visitor saves a file instead
  contactEmail: "",          // the address families write to
  siteUrl: "https://logankenney.github.io/Forever-Bear/",   // where GitHub Pages puts it; change it if a domain is bought
  requestsOpen: false,       // true shows the page as taking founding-family requests
  legalReviewed: false,      // true only after a lawyer has read terms.html and privacy.html
  testBearsSewn: 0,          // timed test bears finished; the plan needs at least 3
  safetyChecked: false       // seams, eyes and labels checked for the states we sell in
};
