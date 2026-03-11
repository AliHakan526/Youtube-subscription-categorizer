document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("category-input");
    const button = document.getElementById("button");

    chrome.storage.local.get(["categories"], (result) => {
        const data = result.categories || {};
        console.log("Current categories:", Object.keys(data));
    });
    
    button.addEventListener("click", (e) => {
        e.preventDefault();
        const categoryName = input.value.trim();
        
        if (!categoryName) return;

        chrome.storage.local.get(["categories"], (result) => {
            // FIX 1: Default to an empty OBJECT {}, not an array []
            const currentData = result.categories || {}; 
            
            // FIX 2: Check if the key exists inside the data object directly
            if (currentData.hasOwnProperty(categoryName)) {
                console.log("This category already exists.");
                return;
            }
            
            // FIX 3: Create the new object by spreading the old one and adding the new key
            // We initialize it with an empty array [] to hold future channel objects
            const updatedData = {
                ...currentData,
                [categoryName]: [] 
            };

            chrome.storage.local.set({ "categories": updatedData }, () => {
                input.value = "";
                console.log("Category added successfully.");
                
                // Optional: Log just the keys to see your list
                console.log(Object.keys(updatedData));
            });
        });

       input.value = ""; 
    });
});


