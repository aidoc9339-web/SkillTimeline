using System;
using UnityEngine;
#if UNITY_EDITOR
using UnityEditor;
using System.IO;
#endif

[CreateAssetMenu(menuName = "SkillTimeline/Data")]
public class SkillTimeline : ScriptableObject
{
    [Serializable] public class CuesItem {
        public string group;
        public string track;
        public double ms;
        public double offsetMs;
    }
    [Serializable] public class Data {
        public double version;
        public double fps;
        public double durationMs;
        public double toleranceMs;
        public CuesItem[] cues;
    }
    public Data data;
    public string ToJson() => JsonUtility.ToJson(data, true);

    public static Data Parse(string json) {
        Data lab = JsonUtility.FromJson<Data>(json);
        if (lab == null || lab.version != 1)
            throw new ArgumentException("Expected a v1 SkillTimeline input");
        return lab;
    }

#if UNITY_EDITOR
    [MenuItem("Tools/SkillTimeline/Import JSON as new asset")]
    public static void Import() {
        string path = EditorUtility.OpenFilePanel("Select validated specification", "", "json");
        if (path.Length == 0) return;
        Data parsed = Parse(File.ReadAllText(path));
        var asset = CreateInstance<SkillTimeline>();
        asset.data = parsed;
        AssetDatabase.CreateAsset(asset, AssetDatabase.GenerateUniqueAssetPath("Assets/SkillTimeline.asset"));
        AssetDatabase.SaveAssets();
        Selection.activeObject = asset;
    }
    [MenuItem("Tools/SkillTimeline/Export selected specification")]
    public static void Export() {
        var asset = Selection.activeObject as SkillTimeline;
        if (!asset) throw new ArgumentException("Select a SkillTimeline asset");
        string path = EditorUtility.SaveFilePanel("Export specification", "", "spec", "json");
        if (path.Length > 0) File.WriteAllText(path, asset.ToJson());
    }
#endif
}
