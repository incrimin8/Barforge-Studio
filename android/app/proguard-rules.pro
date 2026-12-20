# Keep JavaScript bridge methods exposed to the BarForge Studio offline WebView
-keepclassmembers class au.com.n8s.barforgestudio.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
