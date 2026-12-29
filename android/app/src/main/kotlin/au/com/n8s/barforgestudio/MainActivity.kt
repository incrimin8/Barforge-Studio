package au.com.n8s.barforgestudio

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject

class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private var pendingFileChooserCallback: ValueCallback<Array<Uri>>? = null
    private var pendingSaveContent: String? = null
    private var pendingSaveFilename: String = "barforge-export.txt"

    private val openDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        val callback = pendingFileChooserCallback
        pendingFileChooserCallback = null
        callback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
    }

    private val createDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("*/*")
    ) { uri ->
        val content = pendingSaveContent
        val fallbackName = pendingSaveFilename
        pendingSaveContent = null
        if (uri != null && content != null) {
            try {
                contentResolver.openOutputStream(uri)?.use { out ->
                    out.write(content.toByteArray(Charsets.UTF_8))
                }
                notifyWeb("Saved $fallbackName")
            } catch (e: Exception) {
                notifyWeb("Could not save file: ${e.localizedMessage ?: "error"}")
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val studioDark = Color.parseColor("#17201e")
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(studioDark),
            navigationBarStyle = SystemBarStyle.dark(studioDark)
        )

        val root = FrameLayout(this).apply {
            setBackgroundColor(studioDark)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            setBackgroundColor(studioDark)
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }
        root.addView(webView)
        setContentView(root)

        // Apply system bar + on-screen keyboard (IME) insets cleanly for Android 15/16 edge-to-edge
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, windowInsets ->
            val bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            @Suppress("DEPRECATION")
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                // Allow embedded YouTube & SoundCloud iframes to load inside the Beat Deck
                if (!request.isForMainFrame) {
                    return false
                }
                val url = request.url
                if (url.scheme == "barforge" && url.host == "share") {
                    val text = url.getQueryParameter("text").orEmpty()
                    if (text.isNotEmpty()) {
                        sharePlainText("BarForge Studio Lyrics", text)
                    }
                    return true
                }
                if (url.host == "appassets.androidplatform.net") {
                    return false
                }
                if (url.scheme == "https" || url.scheme == "http") {
                    openExternalUrl(url.toString())
                    return true
                }
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                pendingFileChooserCallback?.onReceiveValue(null)
                pendingFileChooserCallback = filePathCallback
                val accepts = fileChooserParams?.acceptTypes.orEmpty()
                val wantsAudio = accepts.any {
                    it.contains("audio", ignoreCase = true) ||
                        it.contains(".mp3", ignoreCase = true) ||
                        it.contains(".wav", ignoreCase = true)
                }
                val mimeTypes = if (wantsAudio) {
                    arrayOf("audio/*", "*/*")
                } else {
                    arrayOf("text/*", "application/json", "*/*")
                }
                openDocumentLauncher.launch(mimeTypes)
                return true
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){return !!(window.__barforgeHandleBack && window.__barforgeHandleBack());})()"
                ) { handled ->
                    if (handled != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        pendingFileChooserCallback?.onReceiveValue(null)
        pendingFileChooserCallback = null
        webView.destroy()
        super.onDestroy()
    }

    private fun sharePlainText(subject: String, text: String) {
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, text)
        }
        startActivity(Intent.createChooser(intent, "Share lyrics"))
    }

    private fun openExternalUrl(url: String) {
        if (!(url.startsWith("https://") || url.startsWith("http://"))) return
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (_: Exception) {
            notifyWeb("Could not open link.")
        }
    }

    private fun notifyWeb(message: String) {
        val escaped = JSONObject.quote(message)
        runOnUiThread {
            webView.evaluateJavascript(
                "if(window.__barforgeNotify) window.__barforgeNotify($escaped);",
                null
            )
        }
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun shareText(title: String, text: String) {
            if (text.isEmpty()) return
            runOnUiThread {
                sharePlainText(title.ifBlank { "BarForge Studio Lyrics" }, text)
            }
        }

        @JavascriptInterface
        fun saveFile(filename: String, content: String, mime: String) {
            runOnUiThread {
                pendingSaveContent = content
                pendingSaveFilename = filename.ifBlank { "barforge-export.txt" }
                createDocumentLauncher.launch(pendingSaveFilename)
            }
        }

        @JavascriptInterface
        fun openExternal(url: String) {
            runOnUiThread {
                openExternalUrl(url)
            }
        }
    }
}
