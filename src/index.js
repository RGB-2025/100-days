const showdown = require('showdown');
const converter = new showdown.Converter();

const Import = {
    context: require.context("./projects", true, /.*/),

    load() {
        const projects = {};

        // For each file
        this.context.keys().forEach(key => {
            // Split path
            const parts = key.split("/");
            const folder = parts[1];  // e.g. "1"
            const file = parts[2];

            // Makes sure every folder gets Project
            if (!projects[folder]) {
                projects[folder] = ProjectFactory.create(folder);
            }

            // Parse to Project if info.md
            if (file === "info.md") {
                const rawText = this.context(key).default || this.context(key);
                projects[folder].setInfo(rawText);
            } else {
                projects[folder].addFile(file);
            }
        });

        return projects;
    }
};

const ProjectFactory = {
    create(folder) {
        return {
            folder,
            info: null,
            files: [],
            setInfo(mdText) {
                this.info = InfoFactory.create(mdText);
            },
            addFile(file) {
                this.files.push(file);
            }
        };
    }
};

const InfoFactory = {
    create(mdText) {
        // First heading (# ...)
        const headingMatch = mdText.match(/^#\s*(.+)$/m);
        const heading = headingMatch ? headingMatch[1].trim() : "";

        // Subheadings
        const goalsMatch = mdText.match(/## Goals([\s\S]*?)(?=##|$)/);
        const tasksMatch = mdText.match(/## Tasks([\s\S]*?)(?=##|$)/);

        return {
            heading,
            goals: goalsMatch ? goalsMatch[1].trim() : "",
            tasks: tasksMatch ? tasksMatch[1].trim() : ""
        };
    }
};


// Render

const projects = Import.load();
const container = document.body;

Object.values(projects).forEach(project => {
    const div = document.createElement("div");

    // Goals and tasks to HTML

    const fileLinks = project.files.map(f => {
        const filePath = `projects/${project.folder}/${f}`;
        return `<li><a href="${filePath}" target="_blank">${f}</a></li>`;
    }).join("");

    div.innerHTML = `
    <h2>Day ${project.folder}: ${project.info?.heading || ""}</h2>
    <h3>Goals</h3>
    ${converter.makeHtml(project.info?.goals || "")}
    <h3>Tasks</h3>
    ${converter.makeHtml(project.info?.tasks || "")}
    <h3>Files</h3>
    <ul>
      ${fileLinks}
    </ul>
    `;


    container.appendChild(div);
});

