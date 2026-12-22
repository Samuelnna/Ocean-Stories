const storyDialog = document.querySelector("#submit-dialog");
const storyForm = document.querySelector("#story-form");
const formMessage = document.querySelector("#form-message");
const maxAttachmentBytes = 10 * 1024 * 1024;
const storageKeys = {
  stories: "ocean-stories-submissions",
  comments: "ocean-stories-comments"
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

document.querySelectorAll("[data-open-submit]").forEach((button) => {
  button.addEventListener("click", () => {
    formMessage.textContent = "";
    storyDialog.showModal();
  });
});

document.querySelectorAll("[data-close-submit]").forEach((button) => {
  button.addEventListener("click", () => storyDialog.close());
});

storyDialog.addEventListener("click", (event) => {
  if (event.target === storyDialog) storyDialog.close();
});

storyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(storyForm);
  const attachment = formData.get("attachment");

  if (attachment.size > maxAttachmentBytes) {
    formMessage.textContent = "Please choose an attachment smaller than 10 MB.";
    return;
  }

  const submissions = readStorage(storageKeys.stories, []);
  submissions.push({
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    title: formData.get("title").trim(),
    story: formData.get("story").trim(),
    attachmentName: attachment.name || "",
    submittedAt: new Date().toISOString()
  });

  if (!writeStorage(storageKeys.stories, submissions)) {
    formMessage.textContent = "This browser could not save your story. Please try again or contact the site team.";
    return;
  }

  storyForm.reset();
  formMessage.textContent = "Thank you for sharing. Your story has been saved in this browser preview.";
});

function renderComments(articleId, area) {
  const comments = readStorage(storageKeys.comments, {})[articleId] || [];
  area.replaceChildren();

  if (comments.length) {
    const list = document.createElement("div");
    list.className = "comment-list";
    comments.forEach(({ name, text }) => {
      const comment = document.createElement("div");
      comment.className = "comment";
      const author = document.createElement("strong");
      author.textContent = name;
      const body = document.createElement("span");
      body.textContent = text;
      comment.append(author, body);
      list.append(comment);
    });
    area.append(list);
  }

  const form = document.createElement("form");
  form.className = "comment-form";
  form.innerHTML = '<input name="name" maxlength="60" required placeholder="Your name" aria-label="Your name"><textarea name="comment" maxlength="500" required placeholder="Add a thoughtful comment..." aria-label="Add a comment"></textarea><button type="submit">Post comment ↗</button>';
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const stored = readStorage(storageKeys.comments, {});
    stored[articleId] ||= [];
    stored[articleId].push({
      name: data.get("name").trim(),
      text: data.get("comment").trim(),
      submittedAt: new Date().toISOString()
    });
    if (!writeStorage(storageKeys.comments, stored)) {
      form.querySelector("button").textContent = "Could not save — try again";
      return;
    }
    renderComments(articleId, area);
    updateCommentCount(articleId);
  });
  area.append(form);
}

function updateCommentCount(articleId) {
  const comments = readStorage(storageKeys.comments, {})[articleId] || [];
  const count = comments.length;
  const label = `${count} ${count === 1 ? "comment" : "comments"}`;
  document.querySelector(`[data-comment-count="${articleId}"]`).textContent = label;
}

document.querySelectorAll("[data-news]").forEach((button) => {
  const articleId = button.dataset.news;
  const area = document.querySelector(`[data-comments="${articleId}"]`);
  updateCommentCount(articleId);
  button.addEventListener("click", () => {
    const opening = area.hidden;
    area.hidden = !opening;
    button.firstChild.textContent = opening ? "Close conversation " : "Join the conversation ";
    if (opening) renderComments(articleId, area);
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isOpen);
});
primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});
