// 로드 러시: web/ 게임을 담는 맥 앱 껍데기. 저장 파일은 ~/Library/Application Support/LordRush/stages.json
import Cocoa
import WebKit

final class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    let file: URL = {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("LordRush")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("stages.json")
    }()

    func applicationDidFinishLaunching(_ n: Notification) {
        let conf = WKWebViewConfiguration()
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.userContentController.add(self, name: "save")
        if let data = try? Data(contentsOf: file), let text = String(data: data, encoding: .utf8),
           let enc = try? JSONEncoder().encode(text), let lit = String(data: enc, encoding: .utf8) {
            conf.userContentController.addUserScript(WKUserScript(source: "window.__SAVE__=\(lit);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        let view = WKWebView(frame: .zero, configuration: conf)
        view.navigationDelegate = self
        let vis = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280, height: 800), h = min(900, vis.height - 40)
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: min(vis.width - 40, h * 1.6), height: h), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "로드 러시"
        window.minSize = NSSize(width: 480, height: 600)
        window.collectionBehavior = .fullScreenPrimary
        window.contentView = view
        window.center()
        window.setFrameAutosaveName("field")
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(view)
        NSApp.activate(ignoringOtherApps: true)
        let web = Bundle.main.resourceURL!.appendingPathComponent("web")
        view.loadFileURL(web.appendingPathComponent("index.html"), allowingReadAccessTo: web)
    }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        if let s = m.body as? String { try? s.data(using: .utf8)?.write(to: file, options: .atomic) }
    }
    // 게임 안의 파일만 열도록 제한
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(a.request.url?.isFileURL == true ? .allow : .cancel)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let menu = NSMenu(), appItem = NSMenuItem(), winItem = NSMenuItem()
menu.addItem(appItem); menu.addItem(winItem)
let m1 = NSMenu(); m1.addItem(withTitle: "로드 러시 가리기", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h"); m1.addItem(withTitle: "로드 러시 종료", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"); appItem.submenu = m1
let m2 = NSMenu(title: "윈도우"); m2.addItem(withTitle: "닫기", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w"); m2.addItem(withTitle: "최소화", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
let fs = m2.addItem(withTitle: "전체 화면", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f"); fs.keyEquivalentModifierMask = [.command, .control]; winItem.submenu = m2
app.mainMenu = menu
let delegate = App()
app.delegate = delegate
app.run()
