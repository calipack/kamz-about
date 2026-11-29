/* ------------------------------------------------------------------
   Site settings. Edit this file only; index.html reads it on load.
   ------------------------------------------------------------------ */
window.SITE_CONFIG = {

  /* DISCORD
     Your numeric user ID (not your username):
     Discord > Settings > Advanced > turn on Developer Mode,
     then right-click yourself anywhere > Copy User ID.

     You must also join the Lanyard server (discord.gg/lanyard).
     Lanyard is the public API that reads your Discord presence.
     Leave empty to show the fallback values below instead. */
  discordId: "1491438813678145689",

  /* Shown until Discord data loads, or if it cannot load.
     Once connected, your Discord display name and username replace these. */
  display: "kamz",
  username: "rundontstop",

  /* true  = once Discord connects, your real Discord display name and username replace the two above.
     false = always show exactly the display and username written above. */
  useDiscordNames: false,

  /* NAME FONT
     The name uses "Bowlby One" as a stand-in. To use a different font file (for example
     a GTA-style font you have the licence for), put it next to index.html named
     name-font.woff2 (or name-font.ttf). It is picked up automatically. */

  /* Discord does not expose "about me" to anyone, so it cannot be synced.
     Use Lanyard's key-value store with a key named "bio" (see Lanyard docs)
     and it will override this text automatically. */
  bio: "human lmfao",

  /* Shown in the contact me panel. Leave empty to hide it. */
  email: "",

  /* DISCORD WEBHOOK (easiest way to get messages in Discord)
     In your server: Server Settings > Integrations > Webhooks > New Webhook,
     pick a channel, Copy Webhook URL, paste it below.
     Warning: this URL is visible to anyone who views your page source, so
     someone could spam it. If that happens, delete the webhook and make a new
     one, or send through a small proxy (Cloudflare Worker) via contactEndpoint.
     Takes priority over contactEndpoint and email. */
  discordWebhook: "https://discord.com/api/webhooks/1576409093835591741/6eJq7GihBqoEKHRmNDuWw9012vmBHUKygcmM7PIUIySQFHHoowPGIvkdkv69RGmzgzU1",

  /* CONTACT FORM ("send me something")
     Messages need somewhere to go. Easiest: make a free form at formspree.io
     (or web3forms.com) and paste its URL here. The form posts JSON to it.
     If this is empty, the form falls back to opening your email app using
     the email above. If both are empty, the form says it is not set up. */
  contactEndpoint: "",

  /* Set to true to show a small line at the bottom of the page with what Lanyard is sending
     (status, whether Spotify is detected, or an error). Turn it back off when everything works. */
  debug: false,

  /* Clock next to your status. e.g. "Europe/London". Empty = visitor's clock. */
  timeZone: undefined,

  /* SPOTIFY
     No Spotify login or API keys are needed. Spotify reaches the page
     through Discord: link Spotify in Discord > Settings > Connections and turn on
     "Display Spotify as your status". */
  spotify: {
    show: true,       // show the now-playing card
    lyrics: true,     // show synced lyrics (fetched from LRCLIB)
    lyricsOffset: 0   // ms; raise if lyrics appear late, lower (negative) if early
  }
};
