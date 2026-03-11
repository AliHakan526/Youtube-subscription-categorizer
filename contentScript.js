const TARGET_SELECTOR = "ytd-guide-section-renderer #items";

let panelElement = null;

waitForElement(TARGET_SELECTOR, appendTheExtensionButton);

function waitForElement(selector, callback) {
    const element = document.querySelector(selector);
    if (element) {
        callback(selector);
        return;
    }
    const observer = new MutationObserver(() => {
        const el = document.querySelector(selector);
        if (el) {
            observer.disconnect();
            callback(selector);
        }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
}

function appendTheExtensionButton(selector) {
    const el = document.querySelector(selector);
    if (!el || document.getElementById("extension-button")) return;

    
    const button = document.createElement("div");
    button.id = "extension-button";
    
    const iconSVG = `
    <svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" focusable="false" style="pointer-events: none; display: block; width: 24px; height: 24px; fill: currentColor;">
        <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"></path>
    </svg>`;
    
    button.innerHTML = `
        <div style="margin-right: 24px;">${iconSVG}</div>
        <div style="flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">Subscription Lists</div>
    `;

    
    Object.assign(button.style, {
        display: "flex", alignItems: "center", cursor: "pointer",
        minHeight: "40px", padding: "0 12px", fontSize: "1.4rem",
        fontWeight: "500", lineHeight: "2rem",
        color: "var(--yt-spec-text-primary)", 
        fontFamily: "Roboto, Arial, sans-serif",
        borderRadius: "10px", marginTop: "8px"
    });

    
    button.addEventListener("mouseenter", () => button.style.backgroundColor = "darkcyan");
    button.addEventListener("mouseleave", () => button.style.backgroundColor = "transparent");

    
    button.addEventListener("click", togglePanel);


    el.insertBefore(button, el.firstElementChild);
}



function togglePanel() {
    
    if (!panelElement) {
        panelElement = createPanel();
        document.body.appendChild(panelElement);
        showCategories(); 
    }

    
    if (panelElement.style.display === "none") {
        panelElement.style.display = "flex";
    } else {
        panelElement.style.display = "none";
    }
}

function createPanel() {
    const element = document.createElement("div");
    element.id = "lists-panel";


    
    
    element.innerHTML = `
        <div style="width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h3 id="panel-title" style="margin:0; font-size:16px;">Categories</h3>
            <button id="close-panel">X</button>
        </div>
        <div id="lists-content" style="width: 100%; overflow-y: auto; flex: 1;"></div>
    `;

    
    Object.assign(element.style, {
        position: "fixed", 
        top: "60px",
        left: "250px", 
        width: "300px",
        height: "400px",
        backgroundColor: "rgb(0, 100, 123)",
        color: "black",
        padding: "15px",
        borderRadius: "8px",
        boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
        display: "flex",
        flexDirection: "column",
        zIndex: "9999",
        display: "none", 
        transition: "all 0.3s ease-in-out",
        alignItems: "center"
    });

    element.animate([   
        { transform: 'scale(0.8)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1 }
    ],{    
        duration: 300,
        easing: 'ease-out'
    });

    Object.assign(element.querySelector("#close-panel").style, {
        backgroundColor: "transparent",
        border: "none",
        fontSize: "16px",
        cursor: "pointer",
        color: "black",
        fontWeight: "bold",
        borderRadius: "50%",
        width: "30px",
        height: "30px",
    });
    element.querySelector("#close-panel").addEventListener("mouseenter", (e) => {
        e.target.style.backgroundColor = "white";
        e.target.style.backdropFilter = "blur(4px)";
    });
    element.querySelector("#close-panel").addEventListener("mouseleave", (e) => {
        e.target.style.backgroundColor = "transparent";
        e.target.style.backdropFilter = "none";
    });
    element.querySelector("#close-panel").addEventListener("click", () => {
        element.style.display = "none";
    });

    

    return element;
}

function showCategories() {
    const container = panelElement.querySelector("#lists-content");
    const title = panelElement.querySelector("#panel-title");
    
    container.innerHTML = ""; 
    title.innerText = "Your Categories";

   
    chrome.storage.local.get(["categories"], (result) => {
        const data = result.categories || {}; 
        
        
        const keys = Array.isArray(data) ? data : Object.keys(data);

        if (keys.length === 0) {
            container.innerHTML = "<div>No categories found.</div>";
            return;
        }

        keys.forEach(categoryName => {
            const btn = document.createElement("div");
            btn.innerText = categoryName;
            
            
            Object.assign(btn.style, {
                padding: "10px",
                margin: "5px 0",
                backgroundColor: "white",
                cursor: "pointer",
                borderRadius: "4px",
                gap: "5px",
                borderRadius: "5px",
            });

           
            btn.addEventListener("click", () => {
                const channels = Array.isArray(data) ? [] : data[categoryName];
                showChannels(categoryName, channels);
            });

            btn.addEventListener("mouseenter", () => {btn.style.backgroundColor = "#052833";btn.style.color="white";});
            btn.addEventListener("mouseleave", () => {btn.style.backgroundColor = "white";btn.style.color="black";});

            container.appendChild(btn);
        });
    });
}

function showChannels(categoryName, channelsList) {
    const container = panelElement.querySelector("#lists-content");
    const title = panelElement.querySelector("#panel-title");

    container.innerHTML = ""; 
    title.innerText = categoryName; 

    
    const backBtn = document.createElement("button");
    backBtn.innerText = "← Back to Categories";
    backBtn.style.marginBottom = "10px";
    backBtn.style.cursor = "pointer";
    backBtn.onclick = showCategories; 
    container.appendChild(backBtn);

    
    if (!channelsList || channelsList.length === 0) {
        const msg = document.createElement("div");
        msg.innerText = "No channels in this list yet.";
        container.appendChild(msg);
        return;
    }

    channelsList.forEach(channel => {
        const item = document.createElement("div");
        const img = document.createElement("img");
        img.src = channel.channelImage;
        img.style.width = "40px";
        img.style.height = "40px";
        img.style.borderRadius = "50%";
        img.style.marginRight = "10px";
        const name = document.createElement("span");
        name.innerText = channel.channelName;
        item.style.display = "flex";
        item.style.alignItems = "center";
        item.style.padding = "8px";
        item.style.borderBottom = "1px solid #ccc";
        item.style.cursor = "pointer";
        item.appendChild(img);
        item.appendChild(name);
        item.addEventListener("click", () => {
            window.open(`https://www.youtube.com/${channel.channelId}`, "_blank");
        });
        container.appendChild(item);
    });
}



const SUBSCRIBE_BTN_SELECTOR = "ytd-subscribe-button-renderer button";


waitForElement(SUBSCRIBE_BTN_SELECTOR, attachSubscribeListener);

function attachSubscribeListener() {
    
    const buttons = document.querySelectorAll(SUBSCRIBE_BTN_SELECTOR);
    
    buttons.forEach(btn => {
        
        if (btn.dataset.hasExtensionListener) return; 
        btn.dataset.hasExtensionListener = "true";

        btn.addEventListener("click", (e) => {
            console.log("Subscribe clicked");
            
            handleSubscriptionEvent(e);
        });
    });
}

function handleSubscriptionEvent(e) {
    
    let channelName = "Unknown";
    let channelImage = "";
    let channelId = "";

    
    const ownerContainer = document.querySelector("ytd-video-owner-renderer");
    
    if (ownerContainer) {
        
        const nameEl = ownerContainer.querySelector("ytd-channel-name #text");
        const imgEl = ownerContainer.querySelector("#img");
        const linkEl = ownerContainer.querySelector("a.yt-simple-endpoint"); 
        
        if (nameEl) channelName = nameEl.innerText;
        if (imgEl) channelImage = imgEl.src;
        if (linkEl) {
            const href = linkEl.href;
            
            channelId = href.split("/").pop(); 
        }
    } else {
        
        const headerContainer = document.querySelector("ytd-channel-header-renderer");
        if (headerContainer) {
            const nameEl = headerContainer.querySelector("#text");
            const imgEl = headerContainer.querySelector("#img");
            
            
            if (nameEl) channelName = nameEl.innerText;
            if (imgEl) channelImage = imgEl.src;
            channelId = window.location.pathname.split("/").pop();
        }
    }

    
    showCategorySelectionPopup(e.clientX, e.clientY, { channelName, channelId, channelImage });
}

function showCategorySelectionPopup(x, y, channelData) {
    
    const existing = document.getElementById("sub-category-popup");
    if (existing) existing.remove();

    const div = document.createElement("div");
    div.id = "sub-category-popup";
    
    Object.assign(div.style, {
        position: "fixed",
        top: `${y + 15}px`,
        left: `${x}px`,
        backgroundColor: "rgb(0, 100, 123)",
        padding: "15px",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
        zIndex: "10000",
        color: "white",
        minWidth: "200px"
    });

    const title = document.createElement("div");
    title.innerText = `Add ${channelData.channelName} to:`;
    title.style.marginBottom = "10px";
    title.style.fontWeight = "bold";
    div.appendChild(title);

    document.body.appendChild(div);

    
    chrome.storage.local.get(["categories"], (result) => {
        const categories = result.categories || {};
        const keys = Object.keys(categories);

        if (keys.length === 0) {
            div.innerHTML += "<div style='font-size:12px;'>No categories found. Create one in the extension settings.</div>";
            setTimeout(() => div.remove(), 3000);
            return;
        }

        keys.forEach(catName => {
            const btn = document.createElement("div");
            btn.innerText = catName;
            Object.assign(btn.style, {
                padding: "8px",
                margin: "4px 0",
                backgroundColor: "rgba(255,255,255,0.9)",
                color: "black",
                cursor: "pointer",
                borderRadius: "4px",
                textAlign: "center"
            });

            btn.addEventListener("mouseenter", () => btn.style.backgroundColor = "white");
            btn.addEventListener("mouseleave", () => btn.style.backgroundColor = "rgba(255,255,255,0.9)");

            
            btn.addEventListener("click", () => {
                saveChannelToCategory(catName, channelData);
                div.remove();
            });

            div.appendChild(btn);
        });
        
        
        setTimeout(() => {
            document.addEventListener("click", function closePopup(e) {
                if (!div.contains(e.target)) {
                    div.remove();
                    document.removeEventListener("click", closePopup);
                }
            }, { once: true });
        }, 100);
    });
}

function saveChannelToCategory(categoryName, channelData) {
    chrome.storage.local.get(["categories"], (result) => {
        const categories = result.categories || {};
        
        
        if (!categories[categoryName]) {
            categories[categoryName] = [];
        }

        
        const alreadyExists = categories[categoryName].some(c => c.channelId === channelData.channelId);
        
        if (!alreadyExists) {
            categories[categoryName].push(channelData);
            
            
            chrome.storage.local.set({ categories: categories }, () => {
                alert(`Saved ${channelData.channelName} to ${categoryName}!`);
            });
        } else {
            alert("Channel already in this category.");
        }
    });
}

const SUBSCRIPTION_RENDERER_SELECTOR = "ytd-subscribe-button-renderer";

waitForElement(SUBSCRIPTION_RENDERER_SELECTOR, startObservingSubscriptionStatus);

function startObservingSubscriptionStatus() {
    const subscribeRenderer = document.querySelector(SUBSCRIPTION_RENDERER_SELECTOR);

    if (!subscribeRenderer) return;

    
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            
            if (mutation.type === "attributes" && mutation.attributeName === "subscribed") {
                
                
                const isNowSubscribed = subscribeRenderer.hasAttribute("subscribed");
                
                if (!isNowSubscribed) {
                    console.log("Unsubscribe detected! Cleaning up lists...");
                    handleUnsubscribeEvent();
                }
            }
        });
    });

    
    observer.observe(subscribeRenderer, { 
        
    });
}

function handleUnsubscribeEvent() {
    
    let channelId = null;
    let channelName = "Unknown Channel";

    
    const ownerLink = document.querySelector("ytd-video-owner-renderer a.yt-simple-endpoint");
    if (ownerLink) {
        channelId = ownerLink.href.split("/").pop();
        channelName = document.querySelector("ytd-channel-name #text").innerText;
    } 
    
    else if (window.location.pathname.includes("/channel/") || window.location.pathname.includes("/@")) {
        channelId = window.location.pathname.split("/").pop();
        const headerName = document.querySelector("ytd-channel-header-renderer #text");
        if(headerName) channelName = headerName.innerText;
    }

    if (!channelId) {
        console.log("Could not identify channel ID. Aborting cleanup.");
        return;
    }

    
    removeChannelFromAllLists(channelId, channelName);
}

function removeChannelFromAllLists(idToRemove, name) {
    chrome.storage.local.get(["categories"], (result) => {
        const categories = result.categories || {};
        const categoryNames = Object.keys(categories);
        let wasRemoved = false;

        categoryNames.forEach(catName => {
            
            const originalLength = categories[catName].length;
            categories[catName] = categories[catName].filter(channel => channel.channelId !== idToRemove);
            
            if (categories[catName].length < originalLength) {
                wasRemoved = true;
                console.log(`Removed ${name} from category: ${catName}`);
            }
        });

        
        if (wasRemoved) {
            chrome.storage.local.set({ categories: categories }, () => {
                
                showToast(`Unsubscribed: Removed ${name} from your lists.`);
            });
        }
    });
}


function showToast(message) {
    const toast = document.createElement("div");
    toast.innerText = message;
    Object.assign(toast.style, {
        position: "fixed",
        bottom: "20px",
        left: "20px",
        backgroundColor: "#333",
        color: "white",
        padding: "12px 24px",
        borderRadius: "4px",
        zIndex: "10001",
        boxShadow: "0 2px 5px rgba(0,0,0,0.3)",
        transition: "opacity 0.5s"
    });
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}