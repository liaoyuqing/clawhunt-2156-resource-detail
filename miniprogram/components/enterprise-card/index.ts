Component({
  properties: {
    enterprise: { type: Object, value: {} },
    size: { type: String, value: "normal" },
  },
  methods: {
    onTap() {
      this.triggerEvent("click", { enterprise: this.data.enterprise });
    },
  },
});
