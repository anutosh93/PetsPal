import UIKit
import WebKit

/// Shows the onboarding prototype full screen, the way the app will sit on an iPhone.
///
/// The page is `prototype/index.html` and `prototype/core.js` from this repository. The build
/// phase "Bundle web prototype" copies them into the app on every build, so the simulator always
/// runs the same prototype as the browser version. Answers are kept in the page's local storage,
/// which survives quitting and reopening the app: that is how resume is tested here.
///
/// The page and this shell talk through one message channel, `petpals`:
/// - page → app: `{type: "screen", tone: "dark" | "light"}` sets the status bar colour;
///   `{type: "haptic", kind: "error" | "success"}` plays a haptic on a real phone.
/// - app → page: `window.petpalsShell("tools")` opens or closes the test tools (on shake).
final class PrototypeViewController: UIViewController {
    private var webView: WKWebView!
    private var statusBarStyle: UIStatusBarStyle = .lightContent

    override var preferredStatusBarStyle: UIStatusBarStyle { statusBarStyle }
    override var canBecomeFirstResponder: Bool { true }

    override func loadView() {
        let contentController = WKUserContentController()
        // Tells the page it is inside the app, before any of its own scripts run.
        contentController.addUserScript(WKUserScript(
            source: "window.PetPalsShell = { platform: 'ios', native: true };",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        ))
        contentController.add(WeakMessageHandler(self), name: "petpals")

        let configuration = WKWebViewConfiguration()
        configuration.userContentController = contentController
        configuration.dataDetectorTypes = []

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = .petpalsGreen
        webView.scrollView.backgroundColor = .petpalsGreen
        // The page lays itself out around the notch and home indicator with CSS safe-area insets.
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.allowsLinkPreview = false
        webView.navigationDelegate = self
        if #available(iOS 16.4, *) {
            // Lets Safari's Web Inspector attach (Safari › Develop › Simulator).
            webView.isInspectable = true
        }
        self.webView = webView
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        guard let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") else {
            showMissingPrototype()
            return
        }
        webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        becomeFirstResponder()
    }

    override func motionEnded(_ motion: UIEvent.EventSubtype, with event: UIEvent?) {
        guard motion == .motionShake else {
            super.motionEnded(motion, with: event)
            return
        }
        webView.evaluateJavaScript("window.petpalsShell && window.petpalsShell('tools');", completionHandler: nil)
    }

    fileprivate func handle(_ message: [String: Any]) {
        switch message["type"] as? String {
        case "screen":
            let style: UIStatusBarStyle = (message["tone"] as? String) == "dark" ? .lightContent : .darkContent
            guard style != statusBarStyle else { return }
            statusBarStyle = style
            setNeedsStatusBarAppearanceUpdate()
        case "haptic":
            let generator = UINotificationFeedbackGenerator()
            generator.notificationOccurred((message["kind"] as? String) == "error" ? .error : .success)
        default:
            break
        }
    }

    private func showMissingPrototype() {
        statusBarStyle = .darkContent
        setNeedsStatusBarAppearanceUpdate()
        let html = """
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <body style="margin:0;padding:96px 24px;font:17px/1.45 -apple-system;background:#F7F2EA;color:#1F1D1A">
        <h2>Prototype files are missing</h2>
        <p>The build step “Bundle web prototype” copies <b>prototype/index.html</b> and
        <b>prototype/core.js</b> into the app. Keep the <b>prototype</b> and <b>ios</b> folders side by
        side, as they are in the repository, then build again.</p>
        </body>
        """
        webView.loadHTMLString(html, baseURL: nil)
    }
}

extension PrototypeViewController: WKNavigationDelegate {
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }
}

/// Keeps the web view's message channel from holding on to the view controller.
@MainActor
private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var owner: PrototypeViewController?

    init(_ owner: PrototypeViewController) {
        self.owner = owner
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        owner?.handle(body)
    }
}

private extension UIColor {
    static let petpalsGreen = UIColor(red: 36 / 255.0, green: 67 / 255.0, blue: 58 / 255.0, alpha: 1)
}
