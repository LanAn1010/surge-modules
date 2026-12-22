// Surge adapter for ZenmoFeiShi/Qx cmcc_sign.js (Quantumult X script)
// Defines the QX globals the original script uses, then loads and runs it unchanged.
(function () {
  var SOURCES = [
    "https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/cmcc_sign.js?v=1.0.0",
    "https://cdn.jsdelivr.net/gh/ZenmoFeiShi/Qx@main/cmcc_sign.js"
  ];

  // $prefs -> $persistentStore (note argument order)
  globalThis.$prefs = {
    valueForKey: function (key) { return $persistentStore.read(key); },
    setValueForKey: function (value, key) { return $persistentStore.write(value, key); }
  };

  // $notify -> $notification.post
  globalThis.$notify = function (title, subtitle, body) {
    $notification.post(title || "", subtitle || "", body || "");
  };

  // $task.fetch -> $httpClient, QX-shaped result {statusCode, headers, body}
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

  function load(i) {
    if (i >= SOURCES.length) {
      $notification.post("中国移动签到", "脚本下载失败", "raw 与 jsDelivr 都拉不到");
      $done({});
      return;
    }
    $httpClient.get({ url: SOURCES[i], timeout: 15 }, function (error, response, data) {
      if (error || !data || data.indexOf("cmccTask") === -1) { load(i + 1); return; }
      try {
        eval(data);
      } catch (e) {
        console.log("[中国移动签到] adapter error: " + (e && e.message || e));
        $notification.post("中国移动签到", "脚本运行失败", String(e && e.message || e));
        $done({});
      }
    });
  }
  load(0);
})();
