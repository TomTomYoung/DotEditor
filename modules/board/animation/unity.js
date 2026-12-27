export const player = `using System;
using UnityEngine;

// Attach to a SpriteRenderer and assign sheet.png and clip.json.
[RequireComponent(typeof(SpriteRenderer))]
public sealed class DotEditorClip : MonoBehaviour {
    [Serializable] class Clip {
        public int width, height, columns;
        public int[] ms;
        public bool loop;
    }
    public Texture2D sheet;
    public TextAsset clip;
    public float pixelsPerUnit = 32;
    private SpriteRenderer target;
    private Sprite[] frames;
    private Clip spec;
    private float elapsed;
    private int index;

    void Start() {
        target = GetComponent<SpriteRenderer>();
        spec = JsonUtility.FromJson<Clip>(clip.text);
        if (sheet.width != spec.columns * spec.width || sheet.height != ((spec.ms.Length + spec.columns - 1) / spec.columns) * spec.height) {
            Debug.LogError("DotEditor: check the texture import size.", this);
            enabled = false;
            return;
        }
        sheet.filterMode = FilterMode.Point;
        frames = new Sprite[spec.ms.Length];
        for (int i = 0; i < frames.Length; ++i) {
            int x = (i % spec.columns) * spec.width;
            int y = sheet.height - (1 + i / spec.columns) * spec.height;
            frames[i] = Sprite.Create(sheet, new Rect(x, y, spec.width, spec.height),
                new Vector2(0.5f, 0.5f), pixelsPerUnit, 0, SpriteMeshType.FullRect);
        }
        target.sprite = frames[0];
    }

    void Update() {
        elapsed += Time.deltaTime * 1000f;
        while (elapsed >= spec.ms[index]) {
            elapsed -= spec.ms[index];
            if (++index >= frames.Length) {
                if (!spec.loop) {
                    index = frames.Length - 1;
                    enabled = false;
                    return;
                }
                index = 0;
            }
        }
        target.sprite = frames[index];
    }

    void OnDestroy() {
        if (frames != null) foreach (var sprite in frames) Destroy(sprite);
    }
}`;
