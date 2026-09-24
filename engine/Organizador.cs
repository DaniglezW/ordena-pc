using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Diagnostics;
using System.Text.RegularExpressions;
using System.Windows.Forms;

public static class Program
{
    [STAThread]
    public static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new MainForm());
    }
}

public sealed class AppConfig
{
    public int Version;
    public string Action;
    public string Uncategorized;
    public string Conflicts;
    public List<SourceConfig> Sources = new List<SourceConfig>();
    public List<CategoryConfig> Categories = new List<CategoryConfig>();
    public List<string> ExcludeNames = new List<string>();
    public List<string> ExcludeExts = new List<string>();
    public int MinSizeKb;
    public int MaxSizeMb;
    public int MaxFiles;
    public bool IncludeHidden;
    public string DetectDuplicates;
}

public sealed class SourceConfig
{
    public string Id;
    public string Kind;
    public string FolderId;
    public string CustomPath;
    public bool Enabled;
    public bool IncludeSubfolders;
    public int MaxDepth;
}

public sealed class CategoryConfig
{
    public string Id;
    public string Name;
    public bool Enabled;
    public List<string> Extensions = new List<string>();
    public string NamePattern;
    public string DestType;
    public string DestFolderId;
    public string DestSubfolder;
    public string DestCustomPath;
    public bool GroupByDate;
    public string DateField;
    public bool GroupBySize;
    public int SizeThresholdMb;
}

public sealed class PlanItem
{
    public string SourceRoot;
    public string FromPath;
    public string ToPath;
    public string CategoryName;
    public string Kind;
}

public static class ConfigLoader
{
    public const string StartMark = "<<<ORGANIZADOR_CONFIG_V1>>>";
    public const string EndMark = "<<<END_ORGANIZADOR_CONFIG_V1>>>";

    public static string ReadRaw()
    {
        string[] args = Environment.GetCommandLineArgs();
        for (int i = 0; i < args.Length - 1; i++)
        {
            if (args[i] == "--config")
            {
                return File.ReadAllText(args[i + 1], Encoding.UTF8);
            }
        }

        string exe = Assembly.GetExecutingAssembly().Location;
        if (!string.IsNullOrEmpty(exe) && File.Exists(exe))
        {
            string fromExe = ExtractUtf16(File.ReadAllBytes(exe), StartMark, EndMark);
            if (!string.IsNullOrWhiteSpace(fromExe))
            {
                return fromExe.Trim();
            }
        }

        string fromBlob = ExtractFromString(ConfigBlob.Value, StartMark, EndMark);
        if (!string.IsNullOrWhiteSpace(fromBlob))
        {
            return fromBlob.Trim();
        }

        return "";
    }

    public static AppConfig Load()
    {
        string raw = ReadRaw();
        if (string.IsNullOrWhiteSpace(raw) || raw[0] != '{')
        {
            throw new InvalidOperationException(
                "Este programa no tiene reglas. Descárgalo de nuevo desde la web.");
        }

        object parsed = MiniJson.Parse(raw);
        Dictionary<string, object> root = parsed as Dictionary<string, object>;
        if (root == null)
        {
            throw new InvalidOperationException("Las reglas del programa no son válidas.");
        }

        AppConfig config = new AppConfig();
        config.Version = GetInt(root, "version", 1);
        config.Action = GetString(root, "action", "move");
        config.Uncategorized = GetString(root, "uncategorized", "leave");
        config.Conflicts = GetString(root, "conflicts", "rename");

        ArrayList sources = GetArray(root, "sources");
        if (sources != null)
        {
            foreach (object item in sources)
            {
                Dictionary<string, object> d = item as Dictionary<string, object>;
                if (d == null) continue;
                SourceConfig source = new SourceConfig();
                source.Id = GetString(d, "id", "");
                source.Kind = GetString(d, "kind", "known");
                source.FolderId = GetString(d, "folderId", "");
                source.CustomPath = GetString(d, "customPath", "");
                source.Enabled = GetBool(d, "enabled", false);
                source.IncludeSubfolders = GetBool(d, "includeSubfolders", false);
                source.MaxDepth = GetInt(d, "maxDepth", 1);
                config.Sources.Add(source);
            }
        }

        ArrayList categories = GetArray(root, "categories");
        if (categories != null)
        {
            foreach (object item in categories)
            {
                Dictionary<string, object> d = item as Dictionary<string, object>;
                if (d == null) continue;
                CategoryConfig cat = new CategoryConfig();
                cat.Id = GetString(d, "id", "");
                cat.Name = GetString(d, "name", cat.Id);
                cat.Enabled = GetBool(d, "enabled", false);
                cat.NamePattern = GetString(d, "namePattern", "");
                cat.GroupByDate = GetBool(d, "groupByDate", false);
                cat.DateField = GetString(d, "dateField", "modified");
                cat.GroupBySize = GetBool(d, "groupBySize", false);
                cat.SizeThresholdMb = GetInt(d, "sizeThresholdMb", 100);
                ArrayList exts = GetArray(d, "extensions");
                if (exts != null)
                {
                    foreach (object ext in exts)
                    {
                        string value = Convert.ToString(ext);
                        if (!string.IsNullOrEmpty(value))
                        {
                            cat.Extensions.Add(value.Trim().TrimStart('.').ToLowerInvariant());
                        }
                    }
                }
                Dictionary<string, object> dest = GetObj(d, "destination");
                if (dest != null)
                {
                    cat.DestType = GetString(dest, "type", "user_folder");
                    cat.DestFolderId = GetString(dest, "folderId", "documents");
                    cat.DestSubfolder = GetString(dest, "subfolder", "");
                    cat.DestCustomPath = GetString(dest, "customPath", "");
                }
                else
                {
                    cat.DestType = "user_folder";
                    cat.DestFolderId = "documents";
                }
                config.Categories.Add(cat);
            }
        }

        Dictionary<string, object> exclusions = GetObj(root, "exclusions");
        if (exclusions != null)
        {
            ArrayList names = GetArray(exclusions, "names");
            if (names != null)
            {
                foreach (object name in names)
                {
                    string value = Convert.ToString(name);
                    if (!string.IsNullOrEmpty(value)) config.ExcludeNames.Add(value);
                }
            }
            ArrayList exts = GetArray(exclusions, "extensions");
            if (exts != null)
            {
                foreach (object ext in exts)
                {
                    string value = Convert.ToString(ext);
                    if (!string.IsNullOrEmpty(value))
                    {
                        config.ExcludeExts.Add(value.Trim().TrimStart('.').ToLowerInvariant());
                    }
                }
            }
            config.MinSizeKb = GetInt(exclusions, "minSizeKb", 0);
            config.MaxSizeMb = GetInt(exclusions, "maxSizeMb", 0);
        }

        Dictionary<string, object> limits = GetObj(root, "limits");
        if (limits != null)
        {
            config.MaxFiles = GetInt(limits, "maxFiles", 2000);
            config.IncludeHidden = GetBool(limits, "includeHidden", false);
            config.DetectDuplicates = GetString(limits, "detectDuplicates", "off");
        }
        else
        {
            config.MaxFiles = 2000;
            config.DetectDuplicates = "off";
        }

        if (config.Version != 1)
        {
            throw new InvalidOperationException("Esta versión del programa no entiende estas reglas.");
        }

        return config;
    }

    static string ExtractUtf16(byte[] bytes, string start, string end)
    {
        byte[] startBytes = Encoding.Unicode.GetBytes(start);
        byte[] endBytes = Encoding.Unicode.GetBytes(end);
        int from = 0;
        while (from < bytes.Length)
        {
            int a = IndexOfFrom(bytes, startBytes, from);
            if (a < 0) break;
            int b = IndexOfFrom(bytes, endBytes, a + startBytes.Length);
            from = a + 2;
            if (b < 0) continue;
            int payload = b - (a + startBytes.Length);
            if (payload < 1024) continue;
            return Encoding.Unicode.GetString(bytes, a + startBytes.Length, payload);
        }
        return "";
    }

    static string ExtractFromString(string blob, string start, string end)
    {
        int a = blob.IndexOf(start, StringComparison.Ordinal);
        int b = blob.IndexOf(end, StringComparison.Ordinal);
        if (a < 0 || b < 0 || b <= a) return "";
        return blob.Substring(a + start.Length, b - a - start.Length);
    }

    static int IndexOfFrom(byte[] haystack, byte[] needle, int from)
    {
        for (int i = from; i <= haystack.Length - needle.Length; i++)
        {
            bool ok = true;
            for (int j = 0; j < needle.Length; j++)
            {
                if (haystack[i + j] != needle[j])
                {
                    ok = false;
                    break;
                }
            }
            if (ok) return i;
        }
        return -1;
    }

    static string GetString(Dictionary<string, object> d, string key, string fallback)
    {
        if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
        return Convert.ToString(d[key]);
    }

    static bool GetBool(Dictionary<string, object> d, string key, bool fallback)
    {
        if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
        object value = d[key];
        if (value is bool) return (bool)value;
        string text = Convert.ToString(value);
        if (text == "true" || text == "True") return true;
        if (text == "false" || text == "False") return false;
        return fallback;
    }

    static int GetInt(Dictionary<string, object> d, string key, int fallback)
    {
        if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
        try { return Convert.ToInt32(d[key]); }
        catch { return fallback; }
    }

    static Dictionary<string, object> GetObj(Dictionary<string, object> d, string key)
    {
        if (d == null || !d.ContainsKey(key)) return null;
        return d[key] as Dictionary<string, object>;
    }

    static ArrayList GetArray(Dictionary<string, object> d, string key)
    {
        if (d == null || !d.ContainsKey(key)) return null;
        return d[key] as ArrayList;
    }
}

public static class MiniJson
{
    public static object Parse(string json)
    {
        Reader reader = new Reader(json);
        object value = reader.ParseValue();
        reader.SkipWs();
        if (!reader.Done)
        {
            throw new InvalidOperationException("JSON incompleto.");
        }
        return value;
    }

    sealed class Reader
    {
        readonly string s;
        int i;

        public Reader(string json)
        {
            s = json == null ? "" : json;
        }

        public bool Done
        {
            get { return i >= s.Length; }
        }

        public void SkipWs()
        {
            while (i < s.Length && char.IsWhiteSpace(s[i])) i++;
        }

        public object ParseValue()
        {
            SkipWs();
            if (Done) throw new InvalidOperationException("JSON vacío.");
            char c = s[i];
            if (c == '{') return ParseObject();
            if (c == '[') return ParseArray();
            if (c == '"') return ParseString();
            if (c == 't' || c == 'f') return ParseBool();
            if (c == 'n') return ParseNull();
            return ParseNumber();
        }

        Dictionary<string, object> ParseObject()
        {
            Dictionary<string, object> map = new Dictionary<string, object>();
            i++;
            SkipWs();
            if (!Done && s[i] == '}') { i++; return map; }
            while (true)
            {
                SkipWs();
                string key = ParseString();
                SkipWs();
                if (Done || s[i] != ':') throw new InvalidOperationException("JSON sin :");
                i++;
                map[key] = ParseValue();
                SkipWs();
                if (Done) throw new InvalidOperationException("JSON sin }");
                if (s[i] == ',') { i++; continue; }
                if (s[i] == '}') { i++; break; }
                throw new InvalidOperationException("JSON de objeto no válido.");
            }
            return map;
        }

        ArrayList ParseArray()
        {
            ArrayList list = new ArrayList();
            i++;
            SkipWs();
            if (!Done && s[i] == ']') { i++; return list; }
            while (true)
            {
                list.Add(ParseValue());
                SkipWs();
                if (Done) throw new InvalidOperationException("JSON sin ]");
                if (s[i] == ',') { i++; continue; }
                if (s[i] == ']') { i++; break; }
                throw new InvalidOperationException("JSON de lista no válido.");
            }
            return list;
        }

        string ParseString()
        {
            if (Done || s[i] != '"') throw new InvalidOperationException("JSON sin cadena.");
            i++;
            StringBuilder sb = new StringBuilder();
            while (!Done)
            {
                char c = s[i++];
                if (c == '"') return sb.ToString();
                if (c != '\\') { sb.Append(c); continue; }
                if (Done) break;
                char e = s[i++];
                if (e == '"' || e == '\\' || e == '/') sb.Append(e);
                else if (e == 'b') sb.Append('\b');
                else if (e == 'f') sb.Append('\f');
                else if (e == 'n') sb.Append('\n');
                else if (e == 'r') sb.Append('\r');
                else if (e == 't') sb.Append('\t');
                else if (e == 'u' && i + 4 <= s.Length)
                {
                    sb.Append((char)Convert.ToInt32(s.Substring(i, 4), 16));
                    i += 4;
                }
            }
            throw new InvalidOperationException("Cadena JSON sin cerrar.");
        }

        object ParseBool()
        {
            if (s.Substring(i).StartsWith("true")) { i += 4; return true; }
            if (s.Substring(i).StartsWith("false")) { i += 5; return false; }
            throw new InvalidOperationException("Booleano JSON no válido.");
        }

        object ParseNull()
        {
            if (s.Substring(i).StartsWith("null")) { i += 4; return null; }
            throw new InvalidOperationException("null JSON no válido.");
        }

        object ParseNumber()
        {
            int start = i;
            if (!Done && (s[i] == '-' || s[i] == '+')) i++;
            while (!Done && (char.IsDigit(s[i]) || s[i] == '.' || s[i] == 'e' || s[i] == 'E' || s[i] == '+' || s[i] == '-'))
            {
                i++;
            }
            string text = s.Substring(start, i - start);
            decimal number = decimal.Parse(text, System.Globalization.CultureInfo.InvariantCulture);
            if (number == decimal.Truncate(number) && number <= int.MaxValue && number >= int.MinValue)
            {
                return decimal.ToInt32(number);
            }
            return number;
        }
    }
}

public static class KnownFolders
{
    static readonly Guid Desktop = new Guid("B4BFCC3A-DB2C-424C-B029-7FE99A87C641");
    static readonly Guid Documents = new Guid("FDD39AD0-238F-46AF-ADB4-6C85480369C7");
    static readonly Guid Downloads = new Guid("374DE290-123F-4565-9164-39C4925E467B");
    static readonly Guid Music = new Guid("4BD8D571-6D19-48D3-BE97-422220080E43");
    static readonly Guid Pictures = new Guid("33E28130-4E1E-4676-835A-98395C3BC3BB");
    static readonly Guid Videos = new Guid("18989B1D-99B5-455B-841C-AB7C74E4DDFC");

    [DllImport("shell32.dll")]
    static extern int SHGetKnownFolderPath(
        [MarshalAs(UnmanagedType.LPStruct)] Guid rfid,
        uint dwFlags,
        IntPtr hToken,
        out IntPtr ppszPath);

    public static string Resolve(string id)
    {
        Guid guid = Guid.Empty;
        Environment.SpecialFolder fallback = Environment.SpecialFolder.MyDocuments;
        if (id == "desktop") { guid = Desktop; fallback = Environment.SpecialFolder.Desktop; }
        else if (id == "documents") { guid = Documents; fallback = Environment.SpecialFolder.MyDocuments; }
        else if (id == "downloads") { guid = Downloads; fallback = Environment.SpecialFolder.UserProfile; }
        else if (id == "music") { guid = Music; fallback = Environment.SpecialFolder.MyMusic; }
        else if (id == "pictures") { guid = Pictures; fallback = Environment.SpecialFolder.MyPictures; }
        else if (id == "videos") { guid = Videos; fallback = Environment.SpecialFolder.MyVideos; }
        else return null;

        IntPtr ptr;
        int hr = SHGetKnownFolderPath(guid, 0, IntPtr.Zero, out ptr);
        if (hr == 0 && ptr != IntPtr.Zero)
        {
            try { return Marshal.PtrToStringUni(ptr); }
            finally { Marshal.FreeCoTaskMem(ptr); }
        }

        string path = Environment.GetFolderPath(fallback);
        if (id == "downloads")
        {
            return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
        }
        return path;
    }
}

public static class PathGuard
{
    public static string Normalize(string path)
    {
        return Path.GetFullPath(path);
    }

    public static bool IsBlocked(string path)
    {
        string full = Normalize(path).TrimEnd('\\', '/');
        List<string> blocked = new List<string>();
        Add(blocked, Environment.GetFolderPath(Environment.SpecialFolder.Windows));
        Add(blocked, Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles));
        Add(blocked, Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86));
        Add(blocked, Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData));

        foreach (string item in blocked)
        {
            if (StartsWithPath(full, item)) return true;
        }

        if (full.IndexOf("$Recycle.Bin", StringComparison.OrdinalIgnoreCase) >= 0) return true;
        if (full.IndexOf("System Volume Information", StringComparison.OrdinalIgnoreCase) >= 0) return true;
        if (full.Length == 2 && full[1] == ':') return true;
        return false;
    }

    static void Add(List<string> list, string path)
    {
        if (!string.IsNullOrEmpty(path)) list.Add(Normalize(path).TrimEnd('\\', '/'));
    }

    static bool StartsWithPath(string full, string root)
    {
        if (string.IsNullOrEmpty(root)) return false;
        if (full.Equals(root, StringComparison.OrdinalIgnoreCase)) return true;
        return full.StartsWith(root + "\\", StringComparison.OrdinalIgnoreCase);
    }
}

public static class Organizer
{
    const int HardCap = 50000;
    const int UnlimitedDepthCap = 8;

    public static string ExeDirectory()
    {
        string loc = Assembly.GetExecutingAssembly().Location;
        return string.IsNullOrEmpty(loc) ? Environment.CurrentDirectory : Path.GetDirectoryName(loc);
    }

    public static string ReportsDir()
    {
        return Path.Combine(ExeDirectory(), "Informes");
    }

    public static string UndoPath()
    {
        return Path.Combine(ReportsDir(), "historial-deshacer.json");
    }

    public static List<PlanItem> BuildPlan(AppConfig config, List<string> notes)
    {
        List<PlanItem> plan = new List<PlanItem>();
        HashSet<string> skipNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        skipNames.Add("Organizador.exe");
        skipNames.Add("LEEME.txt");
        skipNames.Add("Qué hará este programa.txt");
        skipNames.Add("Que hara este programa.txt");
        foreach (string name in config.ExcludeNames)
        {
            if (!string.IsNullOrEmpty(name)) skipNames.Add(name);
        }

        HashSet<string> skipDirs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        skipDirs.Add("Informes");
        skipDirs.Add("_Duplicados");
        skipDirs.Add("_Conflictos");
        skipDirs.Add(".git");
        skipDirs.Add("node_modules");

        List<CategoryConfig> cats = new List<CategoryConfig>();
        foreach (CategoryConfig cat in config.Categories)
        {
            if (cat.Enabled) cats.Add(cat);
        }

        foreach (SourceConfig source in config.Sources)
        {
            if (!source.Enabled) continue;
            string root = ResolveSource(source);
            if (string.IsNullOrEmpty(root) || !Directory.Exists(root))
            {
                notes.Add("No se encontró la carpeta: " + (root ?? source.Id));
                continue;
            }
            if (PathGuard.IsBlocked(root))
            {
                throw new InvalidOperationException("Se rechazó una carpeta de sistema: " + root);
            }

            List<string> files = new List<string>();
            CollectFiles(root, 1, source.IncludeSubfolders ? source.MaxDepth : 1, source.IncludeSubfolders, config, skipNames, skipDirs, files);

            foreach (string file in files)
            {
                if (config.MaxFiles > 0 && plan.Count >= config.MaxFiles)
                {
                    notes.Add("Se alcanzó el tope de " + config.MaxFiles + " archivos.");
                    return plan;
                }
                if (plan.Count >= HardCap)
                {
                    notes.Add("Tope interno de seguridad alcanzado.");
                    return plan;
                }

                FileInfo info;
                try { info = new FileInfo(file); }
                catch { continue; }

                if (!PassesFilters(info, config, skipNames)) continue;

                CategoryConfig cat = MatchCategory(info.Name, cats);
                string destDir;
                string kind;
                if (cat == null)
                {
                    if (config.Uncategorized != "others_folder") continue;
                    destDir = Path.Combine(root, "Otros");
                    kind = "Otros";
                }
                else
                {
                    destDir = ResolveDestination(cat, root, file);
                    kind = cat.Name;
                }

                if (PathGuard.IsBlocked(destDir))
                {
                    notes.Add("Destino bloqueado, se omite: " + destDir);
                    continue;
                }

                string destFile = Path.Combine(destDir, info.Name);
                if (PathsEqual(destFile, file)) continue;

                if (File.Exists(destFile))
                {
                    if (config.Conflicts == "skip")
                    {
                        notes.Add("Ya existe, se deja: " + info.Name);
                        continue;
                    }
                    if (config.Conflicts == "conflicts_folder")
                    {
                        destFile = UniquePath(Path.Combine(root, "_Conflictos", info.Name));
                    }
                    else
                    {
                        destFile = UniquePath(destFile);
                    }
                }

                PlanItem item = new PlanItem();
                item.SourceRoot = root;
                item.FromPath = file;
                item.ToPath = destFile;
                item.CategoryName = kind;
                item.Kind = "file";
                plan.Add(item);
            }
        }

        if (config.DetectDuplicates != "off")
        {
            MarkDuplicates(plan, notes, config.DetectDuplicates == "move");
        }

        return plan;
    }

    public static string Run(AppConfig config, List<PlanItem> plan, bool simulate)
    {
        StringBuilder report = new StringBuilder();
        report.AppendLine(simulate ? "Simulación (no se ha movido nada)" : "Resultado");
        report.AppendLine("Fecha: " + DateTime.Now.ToString("yyyy-MM-dd HH:mm"));
        report.AppendLine("");

        int done = 0;
        int skipped = 0;
        List<PlanItem> applied = new List<PlanItem>();

        foreach (PlanItem item in plan)
        {
            try
            {
                if (simulate)
                {
                    report.AppendLine(config.Action == "copy" ? "Copiaría" : "Movería");
                    report.AppendLine("  " + item.FromPath);
                    report.AppendLine("  → " + item.ToPath);
                    report.AppendLine("  (" + item.CategoryName + ")");
                    report.AppendLine("");
                    done++;
                    continue;
                }

                string destDir = Path.GetDirectoryName(item.ToPath);
                if (PathGuard.IsBlocked(destDir) || PathGuard.IsBlocked(item.FromPath))
                {
                    skipped++;
                    continue;
                }
                Directory.CreateDirectory(destDir);
                if (config.Action == "copy")
                {
                    File.Copy(item.FromPath, item.ToPath, false);
                }
                else
                {
                    File.Move(item.FromPath, item.ToPath);
                }
                applied.Add(item);
                done++;
            }
            catch (Exception ex)
            {
                skipped++;
                report.AppendLine("No se pudo tratar: " + item.FromPath);
                report.AppendLine("  " + ex.Message);
                report.AppendLine("");
            }
        }

        if (!simulate && applied.Count > 0)
        {
            SaveUndo(config.Action, applied);
        }

        report.AppendLine(string.Format("Total: {0}. Omitidos: {1}.", done, skipped));
        Directory.CreateDirectory(ReportsDir());
        string name = simulate ? "Simulacion.txt" : "Ultima-ejecucion.txt";
        string path = Path.Combine(ReportsDir(), name);
        File.WriteAllText(path, report.ToString(), new UTF8Encoding(true));
        return path;
    }

    public static string Undo()
    {
        string path = UndoPath();
        if (!File.Exists(path))
        {
            throw new InvalidOperationException("No hay ninguna organización que deshacer.");
        }

        object parsed = MiniJson.Parse(File.ReadAllText(path, Encoding.UTF8));
        Dictionary<string, object> root = parsed as Dictionary<string, object>;
        if (root == null) throw new InvalidOperationException("El historial está dañado.");
        string action = root.ContainsKey("action") ? Convert.ToString(root["action"]) : "move";
        ArrayList items = root.ContainsKey("items") ? root["items"] as ArrayList : null;
        if (items == null) throw new InvalidOperationException("El historial está vacío.");

        int done = 0;
        int skipped = 0;
        StringBuilder report = new StringBuilder();
        report.AppendLine("Deshacer");
        report.AppendLine("");

        for (int i = items.Count - 1; i >= 0; i--)
        {
            Dictionary<string, object> d = items[i] as Dictionary<string, object>;
            if (d == null) continue;
            string from = Convert.ToString(d["from"]);
            string to = Convert.ToString(d["to"]);
            try
            {
                if (action == "copy")
                {
                    if (File.Exists(to)) File.Delete(to);
                    done++;
                }
                else if (File.Exists(to) && !File.Exists(from))
                {
                    Directory.CreateDirectory(Path.GetDirectoryName(from));
                    File.Move(to, from);
                    done++;
                }
                else
                {
                    skipped++;
                    report.AppendLine("No se pudo devolver: " + to);
                }
            }
            catch (Exception ex)
            {
                skipped++;
                report.AppendLine(ex.Message);
            }
        }

        report.AppendLine(string.Format("Devueltos: {0}. No se pudieron devolver: {1}.", done, skipped));
        string reportPath = Path.Combine(ReportsDir(), "Deshacer.txt");
        File.WriteAllText(reportPath, report.ToString(), new UTF8Encoding(true));
        return reportPath;
    }

    static void SaveUndo(string action, List<PlanItem> items)
    {
        StringBuilder sb = new StringBuilder();
        sb.Append("{\"action\":\"");
        sb.Append(Escape(action));
        sb.Append("\",\"items\":[");
        for (int i = 0; i < items.Count; i++)
        {
            if (i > 0) sb.Append(",");
            sb.Append("{\"from\":\"");
            sb.Append(Escape(items[i].FromPath));
            sb.Append("\",\"to\":\"");
            sb.Append(Escape(items[i].ToPath));
            sb.Append("\"}");
        }
        sb.Append("]}");
        Directory.CreateDirectory(ReportsDir());
        File.WriteAllText(UndoPath(), sb.ToString(), new UTF8Encoding(true));
    }

    static string Escape(string value)
    {
        return (value ?? "").Replace("\\", "\\\\").Replace("\"", "\\\"");
    }

    static string ResolveSource(SourceConfig source)
    {
        if (source.Kind == "custom") return string.IsNullOrWhiteSpace(source.CustomPath) ? null : PathGuard.Normalize(source.CustomPath);
        return KnownFolders.Resolve(source.FolderId);
    }

    static string ResolveDestination(CategoryConfig cat, string sourceRoot, string file)
    {
        string baseDir;
        if (cat.DestType == "custom")
        {
            baseDir = PathGuard.Normalize(cat.DestCustomPath);
        }
        else if (cat.DestType == "inside_source")
        {
            baseDir = sourceRoot;
        }
        else
        {
            baseDir = KnownFolders.Resolve(cat.DestFolderId);
        }

        if (!string.IsNullOrWhiteSpace(cat.DestSubfolder))
        {
            string[] parts = cat.DestSubfolder.Replace('/', '\\').Split('\\');
            foreach (string part in parts)
            {
                if (string.IsNullOrEmpty(part) || part == "." || part == "..") continue;
                baseDir = Path.Combine(baseDir, part);
            }
        }

        if (cat.GroupByDate)
        {
            DateTime dt = cat.DateField == "created" ? File.GetCreationTime(file) : File.GetLastWriteTime(file);
            baseDir = Path.Combine(baseDir, dt.Year.ToString(), dt.Month.ToString("00"));
        }

        if (cat.GroupBySize)
        {
            long mb = new FileInfo(file).Length / (1024 * 1024);
            if (mb >= cat.SizeThresholdMb)
            {
                baseDir = Path.Combine(baseDir, "Archivos grandes");
            }
        }

        return PathGuard.Normalize(baseDir);
    }

    static void CollectFiles(
        string dir,
        int depth,
        int maxDepth,
        bool recurse,
        AppConfig config,
        HashSet<string> skipNames,
        HashSet<string> skipDirs,
        List<string> files)
    {
        if (PathGuard.IsBlocked(dir)) return;
        int cap = maxDepth <= 0 ? UnlimitedDepthCap : maxDepth;

        string[] found;
        try { found = Directory.GetFiles(dir); }
        catch { return; }

        foreach (string file in found)
        {
            files.Add(file);
            if (files.Count >= HardCap) return;
        }

        if (!recurse || depth >= cap) return;

        string[] dirs;
        try { dirs = Directory.GetDirectories(dir); }
        catch { return; }

        foreach (string child in dirs)
        {
            string name = Path.GetFileName(child);
            if (skipDirs.Contains(name) || skipNames.Contains(name)) continue;
            try
            {
                FileAttributes attrs = File.GetAttributes(child);
                if ((attrs & FileAttributes.ReparsePoint) != 0) continue;
                if (!config.IncludeHidden && ((attrs & FileAttributes.Hidden) != 0 || (attrs & FileAttributes.System) != 0))
                {
                    continue;
                }
            }
            catch { continue; }
            CollectFiles(child, depth + 1, cap, true, config, skipNames, skipDirs, files);
            if (files.Count >= HardCap) return;
        }
    }

    static bool PassesFilters(FileInfo info, AppConfig config, HashSet<string> skipNames)
    {
        if (skipNames.Contains(info.Name)) return false;
        if (!config.IncludeHidden)
        {
            if ((info.Attributes & FileAttributes.Hidden) != 0) return false;
            if ((info.Attributes & FileAttributes.System) != 0) return false;
        }

        string ext = info.Extension.TrimStart('.').ToLowerInvariant();
        if (config.ExcludeExts.Contains(ext)) return false;

        long kb = info.Length / 1024;
        if (config.MinSizeKb > 0 && kb < config.MinSizeKb) return false;
        if (config.MaxSizeMb > 0 && info.Length > (long)config.MaxSizeMb * 1024 * 1024) return false;
        return true;
    }

    static CategoryConfig MatchCategory(string fileName, List<CategoryConfig> cats)
    {
        string ext = Path.GetExtension(fileName).TrimStart('.').ToLowerInvariant();
        foreach (CategoryConfig cat in cats)
        {
            bool hasPattern = !string.IsNullOrWhiteSpace(cat.NamePattern);
            bool extOk = cat.Extensions.Contains(ext);
            if (hasPattern)
            {
                if (Wildcard(fileName, cat.NamePattern) && (cat.Extensions.Count == 0 || extOk))
                {
                    return cat;
                }
            }
            else if (extOk)
            {
                return cat;
            }
        }
        return null;
    }

    static bool Wildcard(string text, string pattern)
    {
        string regex = "^" + Regex.Escape(pattern).Replace("\\*", ".*").Replace("\\?", ".") + "$";
        return Regex.IsMatch(text, regex, RegexOptions.IgnoreCase);
    }

    static string UniquePath(string destFile)
    {
        if (!File.Exists(destFile)) return destFile;
        string dir = Path.GetDirectoryName(destFile);
        string name = Path.GetFileNameWithoutExtension(destFile);
        string ext = Path.GetExtension(destFile);
        for (int n = 1; n < 10000; n++)
        {
            string candidate = Path.Combine(dir, string.Format("{0} ({1}){2}", name, n, ext));
            if (!File.Exists(candidate)) return candidate;
        }
        throw new IOException("Demasiados archivos con el mismo nombre.");
    }

    static bool PathsEqual(string a, string b)
    {
        return string.Equals(PathGuard.Normalize(a), PathGuard.Normalize(b), StringComparison.OrdinalIgnoreCase);
    }

    static void MarkDuplicates(List<PlanItem> plan, List<string> notes, bool moveThem)
    {
        Dictionary<long, List<PlanItem>> bySize = new Dictionary<long, List<PlanItem>>();
        foreach (PlanItem item in plan)
        {
            long len;
            try { len = new FileInfo(item.FromPath).Length; }
            catch { continue; }
            if (!bySize.ContainsKey(len)) bySize[len] = new List<PlanItem>();
            bySize[len].Add(item);
        }

        HashSet<PlanItem> extras = new HashSet<PlanItem>();
        foreach (KeyValuePair<long, List<PlanItem>> pair in bySize)
        {
            if (pair.Value.Count < 2) continue;
            Dictionary<string, PlanItem> first = new Dictionary<string, PlanItem>(StringComparer.OrdinalIgnoreCase);
            foreach (PlanItem item in pair.Value)
            {
                string hash;
                try { hash = HashFile(item.FromPath); }
                catch { continue; }
                if (!first.ContainsKey(hash))
                {
                    first[hash] = item;
                }
                else
                {
                    extras.Add(item);
                    notes.Add("Duplicado de " + Path.GetFileName(first[hash].FromPath) + ": " + item.FromPath);
                }
            }
        }

        if (!moveThem) return;
        foreach (PlanItem item in extras)
        {
            item.ToPath = UniquePath(Path.Combine(item.SourceRoot, "_Duplicados", Path.GetFileName(item.FromPath)));
            item.CategoryName = "Duplicados";
        }
    }

    static string HashFile(string path)
    {
        FileInfo info = new FileInfo(path);
        using (SHA256 sha = SHA256.Create())
        using (FileStream fs = File.OpenRead(path))
        {
            if (info.Length <= 8L * 1024 * 1024)
            {
                return BitConverter.ToString(sha.ComputeHash(fs));
            }

            byte[] chunk = new byte[1024 * 1024];
            int n = fs.Read(chunk, 0, chunk.Length);
            sha.TransformBlock(chunk, 0, n, null, 0);
            byte[] len = BitConverter.GetBytes(info.Length);
            sha.TransformBlock(len, 0, len.Length, null, 0);
            fs.Seek(-Math.Min(chunk.Length, info.Length), SeekOrigin.End);
            int m = fs.Read(chunk, 0, chunk.Length);
            sha.TransformFinalBlock(chunk, 0, m);
            return BitConverter.ToString(sha.Hash);
        }
    }
}

public sealed class MainForm : Form
{
    readonly TextBox summaryBox;
    readonly TextBox logBox;
    readonly Button simulateButton;
    readonly Button organizeButton;
    readonly Button undoButton;
    readonly Button reportsButton;
    AppConfig config;

    public MainForm()
    {
        Text = "Organizador de Archivos";
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        MinimizeBox = true;
        ClientSize = new Size(720, 620);
        Font = new Font("Segoe UI", 10f);
        BackColor = Color.FromArgb(243, 246, 244);
        ForeColor = Color.FromArgb(20, 36, 31);

        Panel header = new Panel();
        header.Dock = DockStyle.Top;
        header.Height = 92;
        header.BackColor = Color.FromArgb(15, 118, 110);
        header.Padding = new Padding(24, 18, 24, 18);

        Label title = new Label();
        title.AutoSize = true;
        title.ForeColor = Color.White;
        title.Font = new Font("Segoe UI Semibold", 16f);
        title.Text = "Organizador de Archivos";
        title.Location = new Point(24, 16);
        header.Controls.Add(title);

        Label subtitle = new Label();
        subtitle.AutoSize = true;
        subtitle.ForeColor = Color.FromArgb(204, 251, 241);
        subtitle.Font = new Font("Segoe UI", 9.5f);
        subtitle.Text = "Este programa solo organiza las carpetas que elegiste en la web.";
        subtitle.Location = new Point(24, 50);
        header.Controls.Add(subtitle);

        summaryBox = new TextBox();
        summaryBox.Multiline = true;
        summaryBox.ReadOnly = true;
        summaryBox.ScrollBars = ScrollBars.Vertical;
        summaryBox.BorderStyle = BorderStyle.None;
        summaryBox.BackColor = Color.White;
        summaryBox.Location = new Point(24, 112);
        summaryBox.Size = new Size(672, 250);

        logBox = new TextBox();
        logBox.Multiline = true;
        logBox.ReadOnly = true;
        logBox.ScrollBars = ScrollBars.Vertical;
        logBox.BorderStyle = BorderStyle.None;
        logBox.BackColor = Color.FromArgb(236, 242, 239);
        logBox.Location = new Point(24, 376);
        logBox.Size = new Size(672, 140);
        logBox.Text = "Pulsa «Ver qué haría» antes de organizar.";

        simulateButton = MakeButton("Ver qué haría", 24, 532, Color.White, Color.FromArgb(20, 36, 31));
        organizeButton = MakeButton("Organizar ahora", 200, 532, Color.FromArgb(15, 118, 110), Color.White);
        undoButton = MakeButton("Deshacer", 376, 532, Color.White, Color.FromArgb(20, 36, 31));
        reportsButton = MakeButton("Informes", 552, 532, Color.White, Color.FromArgb(20, 36, 31));
        reportsButton.Size = new Size(144, 40);

        simulateButton.Click += OnSimulate;
        organizeButton.Click += OnOrganize;
        undoButton.Click += OnUndo;
        reportsButton.Click += OnOpenReports;

        Controls.Add(header);
        Controls.Add(summaryBox);
        Controls.Add(logBox);
        Controls.Add(simulateButton);
        Controls.Add(organizeButton);
        Controls.Add(undoButton);
        Controls.Add(reportsButton);

        Load += OnLoad;
    }

    Button MakeButton(string text, int x, int y, Color back, Color fore)
    {
        Button button = new Button();
        button.Text = text;
        button.Location = new Point(x, y);
        button.Size = new Size(176, 40);
        button.FlatStyle = FlatStyle.Flat;
        button.FlatAppearance.BorderColor = Color.FromArgb(215, 227, 222);
        button.BackColor = back;
        button.ForeColor = fore;
        button.Font = new Font("Segoe UI Semibold", 10f);
        return button;
    }

    void OnLoad(object sender, EventArgs e)
    {
        try
        {
            config = ConfigLoader.Load();
            summaryBox.Text = BuildSummary(config);
        }
        catch (Exception ex)
        {
            summaryBox.Text = ex.Message;
            simulateButton.Enabled = false;
            organizeButton.Enabled = false;
        }
    }

    void OnSimulate(object sender, EventArgs e)
    {
        RunSafe(true);
    }

    void OnOrganize(object sender, EventArgs e)
    {
        DialogResult ok = MessageBox.Show(
            this,
            "Se van a organizar los archivos según las reglas de arriba.\n\n¿Seguro?",
            "Confirmar",
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Question,
            MessageBoxDefaultButton.Button2);
        if (ok != DialogResult.Yes) return;
        RunSafe(false);
    }

    void OnOpenReports(object sender, EventArgs e)
    {
        try
        {
            Directory.CreateDirectory(Organizer.ReportsDir());
            Process.Start(new ProcessStartInfo(Organizer.ReportsDir()) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, ex.Message, "Informes", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
    }

    void OnUndo(object sender, EventArgs e)
    {
        SetBusy(true);
        try
        {
            string path = Organizer.Undo();
            logBox.Text = "Deshecho. Informe: " + path;
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, ex.Message, "Deshacer", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
        finally
        {
            SetBusy(false);
        }
    }

    void RunSafe(bool simulate)
    {
        SetBusy(true);
        try
        {
            List<string> notes = new List<string>();
            List<PlanItem> plan = Organizer.BuildPlan(config, notes);
            if (!simulate && plan.Count == 0)
            {
                logBox.Text = "No hay archivos que organizar con estas reglas.";
                return;
            }
            string report = Organizer.Run(config, plan, simulate);
            StringBuilder sb = new StringBuilder();
            sb.AppendLine(simulate
                ? "Simulación lista. No se ha movido nada."
                : "Hecho. Puedes deshacer esta organización.");
            sb.AppendLine("Archivos previstos: " + plan.Count);
            foreach (string note in notes)
            {
                sb.AppendLine(note);
            }
            sb.AppendLine("Informe: " + report);
            logBox.Text = sb.ToString();
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, ex.Message, "Organizador", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
        finally
        {
            SetBusy(false);
        }
    }

    void SetBusy(bool busy)
    {
        simulateButton.Enabled = !busy && config != null;
        organizeButton.Enabled = !busy && config != null;
        undoButton.Enabled = !busy;
        UseWaitCursor = busy;
    }

    static string BuildSummary(AppConfig config)
    {
        StringBuilder sb = new StringBuilder();
        sb.AppendLine("Este programa NO usa internet y NO pide ser administrador.");
        sb.AppendLine("");
        sb.AppendLine("Va a MIRAR (no borrar) en:");
        foreach (SourceConfig source in config.Sources)
        {
            if (!source.Enabled) continue;
            string label = source.Kind == "custom" ? source.CustomPath : FolderLabel(source.FolderId);
            string depth = source.IncludeSubfolders
                ? (source.MaxDepth == 0 ? "incluyendo subcarpetas" : "con subcarpetas")
                : "sin entrar en subcarpetas";
            sb.AppendLine("  • " + label + "  (" + depth + ")");
        }
        sb.AppendLine("");
        sb.AppendLine(config.Action == "copy" ? "COPIARÁ:" : "MOVERÁ:");
        foreach (CategoryConfig cat in config.Categories)
        {
            if (!cat.Enabled) continue;
            sb.AppendLine("  • " + cat.Name + "  →  " + DestLabel(cat));
        }
        sb.AppendLine(config.Uncategorized == "leave"
            ? "  • Lo demás  →  se deja donde está"
            : "  • Lo demás  →  carpeta Otros");
        sb.AppendLine("");
        if (config.Conflicts == "rename")
            sb.AppendLine("Si un archivo ya existe: lo renombra (informe (1).pdf).");
        else if (config.Conflicts == "skip")
            sb.AppendLine("Si un archivo ya existe: lo deja en su sitio.");
        else
            sb.AppendLine("Si un archivo ya existe: lo aparta a _Conflictos.");
        sb.AppendLine("");
        sb.AppendLine("La primera vez se recomienda pulsar «Ver qué haría».");
        return sb.ToString();
    }

    static string FolderLabel(string id)
    {
        if (id == "desktop") return "Escritorio";
        if (id == "downloads") return "Descargas";
        if (id == "documents") return "Documentos";
        if (id == "pictures") return "Imágenes";
        if (id == "videos") return "Vídeos";
        if (id == "music") return "Música";
        return id;
    }

    static string DestLabel(CategoryConfig cat)
    {
        string sub = string.IsNullOrWhiteSpace(cat.DestSubfolder) ? "" : " / " + cat.DestSubfolder;
        if (cat.DestType == "custom") return cat.DestCustomPath + sub;
        if (cat.DestType == "inside_source") return "subcarpeta del origen" + sub;
        return FolderLabel(cat.DestFolderId) + sub;
    }
}
