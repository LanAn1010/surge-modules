// Surge wrapper for fmz200/wool_scripts get_cookie.js (PingMe capture)
// The original notifies on every capture; here the success notification is
// shown at most once every 7 days, so re-entering PingMe stays quiet.
(function () {
  var FLAG = "pingme_capture_notified_at";
  var queued = [];
  var realPost = $notification.post.bind($notification);
  var realDone = $done;

  $notification.post = function (title, subtitle, body) {
    queued.push([title || "", subtitle || "", body || ""]);
  };
  globalThis.$done = function (result) {
    var last = parseInt($persistentStore.read(FLAG) || "0", 10);
    var show = Date.now() - last > 7 * 24 * 3600 * 1000;
    queued.forEach(function (n) {
      var isSuccess = n[0].indexOf("PingMe 获取成功") !== -1;
      if (isSuccess && !show) return;
      realPost(n[0], n[1], n[2]);
      if (isSuccess) $persistentStore.write(String(Date.now()), FLAG);
    });
    realDone(result || {});
  };

  $httpClient.get({
    url: "https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/cookie/get_cookie.js",
    timeout: 15
  }, function (error, response, data) {
    if (error || !data) { realDone({}); return; }
    try { eval(data); } catch (e) { console.log("[PingMe capture] " + (e && e.message || e)); realDone({}); }
  });
})();
