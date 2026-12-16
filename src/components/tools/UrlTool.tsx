import { useState } from "react";
import { Link, Copy, Check, Eraser } from "lucide-react";
import { ToolPage } from "../ToolPage";
import { copyToClipboard } from "../copyUtil";
import { toast } from "sonner";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (!text) return;
    copyToClipboard(text);
    toast("已复制到剪贴板");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="absolute right-2 top-2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/80 cursor-pointer transition-colors"
      title="复制"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

type EncodeMode = "component" | "full";

const ENCODE_MODES: { value: EncodeMode; label: string; hint: string }[] = [
  { value: "component", label: "参数值", hint: "编码所有特殊字符，适合单独的参数、密码、回调地址" },
  { value: "full", label: "完整 URL", hint: "保留 : / ? & = + 等 URL 结构字符，只编码中文、空格等" },
];

export default function UrlTool() {
  const [encoded, setEncoded] = useState("");
  const [decoded, setDecoded] = useState("");
  const [mode, setMode] = useState<EncodeMode>("component");
  const [error, setError] = useState("");

  const updateEncoded = (text: string, m: EncodeMode) => {
    try {
      setEncoded(m === "full" ? encodeURI(text) : encodeURIComponent(text));
      setError("");
    } catch {
      setEncoded("");
      setError("编码失败：明文包含无效字符");
    }
  };

  const handleEncodedChange = (text: string) => {
    setEncoded(text);
    try {
      setDecoded(decodeURIComponent(text));
      setError("");
    } catch {
      setDecoded("");
      setError("解码失败：% 后面不是有效的编码，请检查内容是否完整");
    }
  };

  const handleDecodedChange = (text: string) => {
    setDecoded(text);
    updateEncoded(text, mode);
  };

  const handleModeChange = (m: EncodeMode) => {
    if (m === mode) return;
    setMode(m);
    // 没有明文时（例如解码失败）保留用户输入的内容
    if (decoded) updateEncoded(decoded, m);
  };

  const clear = () => { setEncoded(""); setDecoded(""); setError(""); };

  return (
    <ToolPage title="URL 编解码" description="URL 编码与解码，支持完整 URL" icon={<Link className="w-5 h-5" />}>
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[12px] text-muted-foreground">编码后的 URL</label>
            <button
              onClick={clear}
              className="px-2.5 py-1 rounded-md text-[12px] cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center gap-1"
            >
              <Eraser className="w-3 h-3" /> 清空
            </button>
          </div>
          <div className="relative">
            <textarea
              value={encoded}
              onChange={(e) => handleEncodedChange(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 pr-10 rounded-xl border border-border bg-muted/50 text-[14px] font-mono resize-none placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/65 focus:border-foreground/65"
              placeholder="输入或粘贴编码后的 URL..."
            />
            <CopyButton text={encoded} />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[12px] text-muted-foreground">明文（解码后）</label>
            <div className="flex items-center gap-2" role="group" aria-label="编码方式">
              <span className="text-[12px] text-muted-foreground">编码方式</span>
              <div className="flex rounded-lg bg-muted p-0.5">
                {ENCODE_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={mode === m.value}
                    title={m.hint}
                    onClick={() => handleModeChange(m.value)}
                    className={`px-2.5 py-1 rounded-md text-[12px] cursor-pointer transition-colors ${
                      mode === m.value
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="relative">
            <textarea
              value={decoded}
              onChange={(e) => handleDecodedChange(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 pr-10 rounded-xl border border-border bg-muted/50 text-[14px] font-mono resize-none placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/65 focus:border-foreground/65"
              placeholder="输入明文或 URL..."
            />
            <CopyButton text={decoded} />
          </div>
          {error ? (
            <p role="alert" className="text-[12px] text-destructive">{error}</p>
          ) : (
            <p className="text-[12px] text-muted-foreground">
              {ENCODE_MODES.find((m) => m.value === mode)?.hint}
            </p>
          )}
        </div>
      </div>
    </ToolPage>
  );
}
