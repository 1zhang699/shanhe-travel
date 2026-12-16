using System;
using System.Drawing;
using System.Windows.Forms;
using System.IO;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class TravelWindow : Form {
    private readonly WebView2 web = new WebView2();
    private const string Host = "shanhe.example";
    private const string StartUrl = "https://shanhe.example/index.html";
    private readonly string assets = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
    private TravelWindow() {
        Text = "山河足迹";
        StartPosition = FormStartPosition.CenterScreen;
        Width = Math.Min(1360, Screen.PrimaryScreen.WorkingArea.Width);
        Height = Math.Min(930, Screen.PrimaryScreen.WorkingArea.Height);
        MinimumSize = new Size(380, 580);
        BackColor = Color.FromArgb(242, 248, 245);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        Shown += OpenApp;
    }
    private async void OpenApp(object sender, EventArgs args) {
        try {
            if (!File.Exists(Path.Combine(assets, "index.html"))) {
                MessageBox.Show("请解压整个压缩包，保留 app 文件夹和所有组件后再打开。", Text);
                Close(); return;
            }
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(local, "ShanheTravel", "WebView"));
            await web.EnsureCoreWebView2Async(env);
            var core = web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(Host, assets, CoreWebView2HostResourceAccessKind.Deny);
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = false;
            core.NavigationStarting += (s,e) => {if (e.Uri != StartUrl) e.Cancel=true;};
            core.NewWindowRequested += (s,e) => e.Handled=true;
            core.PermissionRequested += (s,e) => e.State=CoreWebView2PermissionState.Deny;
            core.Navigate(StartUrl);
        } catch (Exception e) {
            MessageBox.Show("启动失败。请确认已解压全部文件，并已安装 Microsoft Edge WebView2 运行时。\r\n\r\n" + e.Message, Text);
            Close();
        }
    }
    [STAThread]
    public static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new TravelWindow());
    }
}
