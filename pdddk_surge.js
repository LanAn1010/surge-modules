// Surge adapter for ZenmoFeiShi/Qx pdddk.js (Quantumult X script)
// Defines the QX globals the original script uses, then loads and runs it unchanged.
// Capture rules match many Pinduoduo requests, so in request mode the upstream
// script is cached for 1 hour to avoid fetching it on every request.
(function () {
  var SOURCES = [
    "https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pdddk.js?v=1.2.0",
    "https://cdn.jsdelivr.net/gh/ZenmoFeiShi/Qx@main/pdddk.js"
  ];
  var CACHE_KEY = "pdddk_surge_cache_v1";
  var isRequest = typeof $request !== "undefined" && $request !== null;

  globalThis.$prefs = {
    valueForKey: function (key) { return $persistentStore.read(key); },
    setValueForKey: function (value, key) { return $persistentStore.write(value, key); }
  };

  globalThis.$notify = function (title, subtitle, body) {
    $notification.post(title || "", subtitle || "", body || "");
  };

  globalThis.$task = {
    fetch: function (opts) {
      return new Promise(function (resolve, reject) {
        var method = String(opts.method || "GET").toLowerCase();
        var req = {
          url: opts.url,
          headers: opts.headers || {},
          timeout: 30,
          "auto-cookie": false,
          "auto-redirect": true
        };
        if (opts.body != null) req.body = opts.body;
        if (opts.opts && opts.opts.policy) {
          req.policy = opts.opts.policy === "direct" ? "DIRECT" : opts.opts.policy;
        }
        var fn = $httpClient[method] || $httpClient.get;
        fn(req, function (error, response, data) {
          if (error) { reject(new Error(String(error))); return; }
          resolve({
            statusCode: response ? response.status : 0,
            headers: response ? response.headers : {},
            body: data || ""
          });
        });
      });
    }
  };

  function run(code) {
    try {
      eval(code);
    } catch (e) {
      console.log("[PDD] adapter error: " + (e && e.message || e));
      if (!isRequest) $notification.post("拼多多打卡", "脚本运行失败", String(e && e.message || e));
      $done({});
    }
  }

  if (isRequest) {
    try {
      var cached = JSON.parse($persistentStore.read(CACHE_KEY) || "null");
      if (cached && cached.code && Date.now() - cached.at < 3600000) { run(cached.code); return; }
    } catch (_) {}
  }

  function load(i) {
    if (i >= SOURCES.length) {
      if (!isRequest) $notification.post("拼多多打卡", "脚本下载失败", "raw 与 jsDelivr 都拉不到");
      $done({});
      return;
    }
    $httpClient.get({ url: SOURCES[i], timeout: 15 }, function (error, response, data) {
      if (error || !data || data.indexOf("pddIsRequest") === -1) { load(i + 1); return; }
      try { $persistentStore.write(JSON.stringify({ at: Date.now(), code: data }), CACHE_KEY); } catch (_) {}
      run(data);
    });
  }
  load(0);
})();
