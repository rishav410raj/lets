
(() => {
    const localHosts = ["localhost", "127.0.0.1"];
  
    const API_ORIGIN = localHosts.includes(window.location.hostname)
      ? "http://localhost:5000"
      : "https://letstalkbgp.com";
  
    const DISMISSED_KEY = "letstalk_dismissed_notifications";
  
    function getDismissedIds() {
      try {
        return JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]");
      } catch {
        return [];
      }
    }
  
    function saveDismissedId(id) {
      const ids = getDismissedIds();
  
      if (!ids.includes(id)) {
        ids.push(id);
        localStorage.setItem(DISMISSED_KEY, JSON.stringify(ids));
      }
    }
  
    function createNotification(item, container) {
      const card = document.createElement("article");
      card.className = "lt-notification-card";
  
      const header = document.createElement("div");
      header.className = "lt-notification-header";
  
      const titleWrap = document.createElement("div");
      titleWrap.className = "lt-notification-title-wrap";
  
      const icon = document.createElement("span");
      icon.className = "lt-notification-icon";
      icon.textContent = "🔔";
      icon.setAttribute("aria-hidden", "true");
  
      const title = document.createElement("h3");
      title.className = "lt-notification-title";
      title.textContent = item.title;
  
      titleWrap.append(icon, title);
  
      const close = document.createElement("button");
      close.type = "button";
      close.className = "lt-notification-close";
      close.textContent = "×";
      close.setAttribute("aria-label", "Close notification");
  
      close.addEventListener("click", () => {
        saveDismissedId(String(item._id));
        card.remove();
  
        if (!container.children.length) {
          container.remove();
        }
      });
  
      header.append(titleWrap, close);
  
      const message = document.createElement("p");
      message.className = "lt-notification-message";
      message.textContent = item.message;
  
      card.append(header, message);
  
      if (item.linkText && item.linkUrl) {
        try {
          const url = new URL(item.linkUrl);
  
          if (["http:", "https:"].includes(url.protocol)) {
            const link = document.createElement("a");
            link.className = "lt-notification-link";
            link.textContent = item.linkText;
            link.href = url.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
  
            card.appendChild(link);
          }
        } catch {
          // Ignore an invalid optional link.
        }
      }
  
      return card;
    }
  
    async function showNotifications() {
      try {
        const response = await fetch(API_ORIGIN + "/api/notifications", {
          method: "GET",
          cache: "no-store"
        });
  
        if (!response.ok) return;
  
        const data = await response.json();
  
        if (!data.success || !Array.isArray(data.notifications)) return;
  
        const dismissed = getDismissedIds();
  
        const visible = data.notifications.filter(item =>
          item &&
          item._id &&
          item.title &&
          item.message &&
          !dismissed.includes(String(item._id))
        );
  
        if (!visible.length) return;
  
        const container = document.createElement("section");
        container.className = "lt-notifications";
        container.setAttribute("aria-label", "Website notifications");
        container.setAttribute("aria-live", "polite");
  
        const heading = document.createElement("div");
        heading.className = "lt-notifications-heading";
        heading.textContent = "Updates from Let's Talk";
  
        container.appendChild(heading);
  
        visible.forEach(item => {
          container.appendChild(createNotification(item, container));
        });
  
        document.body.appendChild(container);
      } catch (error) {
        console.warn("Website notifications could not be loaded:", error);
      }
    }
  
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        window.setTimeout(showNotifications, 700);
      });
    } else {
      window.setTimeout(showNotifications, 700);
    }
  })();
  