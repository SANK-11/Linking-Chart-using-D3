// the place to define the vowels and consonants
const colorScale = d3.scaleOrdinal()
    .domain(["vowels", "consonants", "punctuation"]) .range(["#8dd3c7", "#ffffcc", "#bebada"]); 

// This is where tooltip is defined
const tooltip = d3.select("#tooltip");

// Punctuation not working
function notworking(str) {
    return str.replace(/([!"#$%&'()*+,./:;<=>?@[\]^`{|}~])/g, '\\$1');
}

// Sort the char
function assortChar(char) {
    const vowels = "aeiouy";
    const consonants = "bcdfghjklmnpqrstvwxz";
    const punctuation = ",!?:;";

    if (vowels.includes(char.toLowerCase())) return "vowels";
    if (consonants.includes(char.toLowerCase())) return "consonants";
    if (punctuation.includes(char)) return "punctuation";
    return null;
}

// Counting the Characters
function countChra(text) {
    const cntchar = { vowels: {}, consonants: {}, punctuation: {} };

    for (const char of text) {
        const type = assortChar(char);
        if (!type) continue;

        const lowcar = char.toLowerCase();
        if (type === "vowels") {
            cntchar.vowels[lowcar] = (cntchar.vowels[lowcar] || 0) + 1;
        } else if (type === "consonants") {
            cntchar.consonants[lowcar] = (cntchar.consonants[lowcar] || 0) + 1;
        } else if (type === "punctuation") {
            cntchar.punctuation[lowcar] = (cntchar.punctuation[lowcar] || 0) + 1;
        }
    }
    
    // here counting the number of times it has been counted
    const vwltot = Object.values(cntchar.vowels).reduce((sum, count) => sum + count, 0);

    const consttot = Object.values(cntchar.consonants).reduce((sum, count) => sum + count, 0);
    const puncttot = Object.values(cntchar.punctuation).reduce((sum, count) => sum + count, 0);
    
    // incresing the punctutaion a bit wider cause it was small
    const minpunctpercent = 0.15; 
    const gapping = vwltot + consttot + puncttot;
    const punctgap = puncttot / gapping;
    
    if (puncttot > 0 && punctgap < minpunctpercent) {
        
        const factor = (gapping - (gapping * minpunctpercent)) / (vwltot + consttot);
        
        
        Object.keys(cntchar.vowels).forEach(key => {
            cntchar.vowels[key] = Math.round(cntchar.vowels[key] * factor);
        });
        
        Object.keys(cntchar.consonants).forEach(key => {
            cntchar.consonants[key] = Math.round(cntchar.consonants[key] * factor);
        });
    }

    return {
        name: "datafromtext",
        children: [
            { name: "consonants", children: Object.entries(cntchar.consonants).map(([char, count]) => ({ name: char, value: count })) },
            { name: "vowels", children: Object.entries(cntchar.vowels).map(([char, count]) => ({ name: char, value: count })) },
            { name: "punctuation", children: Object.entries(cntchar.punctuation).map(([char, count]) => ({ name: char, value: count })) }
        ]
    };
}

// Treemap box and the rect
function createTreemap(data) {
    const mainW = 580;
    const mainH = 400;
    const gapping = { t: 10, d: 10, r: 10, l: 10 };

    const svg = d3.select("#treemap_svg")
        .attr("width", mainW) .attr("height", mainH);

    svg.selectAll("*").remove();

    
    const constinfo = data.children.find(d => d.name === "consonants").children;
    const vowelinfo = data.children.find(d => d.name === "vowels").children;
    const punctinfo = data.children.find(d => d.name === "punctuation").children;

    
    const constol = constinfo.reduce((sum, d) => sum + d.value, 0);
    const voweltol = vowelinfo.reduce((sum, d) => sum + d.value, 0);
    const puncttol = punctinfo.reduce((sum, d) => sum + d.value, 0);
    const total = constol + voweltol + puncttol;

    
    const sidew = mainW - gapping.l - gapping.r;
    const sideh = mainH - gapping.t - gapping.d;
    
    
    const punctawide = Math.max(sidew * 0.02, 15);
    const bigwide = sidew - punctawide;
    
    
    const constthigh = (constol / (constol + voweltol)) * sideh;
    const vowehigh = sideh - constthigh;

    
    const constmapp = d3.treemap() .size([bigwide, constthigh]) .padding(2.0);
    
    const vowmapp = d3.treemap()  .size([bigwide, vowehigh]) .padding(2.0);
    
    const punctmapp = d3.treemap() .size([punctawide, sideh]) .padding(1.0);

    // this is where i add the main tree for all 

    const base_const = d3.hierarchy({name: "consonants", children: constinfo}).sum(d => d.value);
    
    const base_vow = d3.hierarchy({name: "vowels", children: vowelinfo}) .sum(d => d.value);
    
    const base_punct = d3.hierarchy({name: "punctuation", children: punctinfo})  .sum(d => d.value);

    constmapp(base_const);
    vowmapp(base_vow);
    punctmapp(base_punct);

   
    base_const.leaves().forEach(d => {
        d.x0 += gapping.l; d.x1 += gapping.l;
        d.y0 += gapping.t;    d.y1 += gapping.t;
    });
    
    base_vow.leaves().forEach(d => {
        d.x0 += gapping.l;   d.x1 += gapping.l;
        d.y0 += gapping.t + constthigh;    d.y1 += gapping.t + constthigh;
    });
    
    base_punct.leaves().forEach(d => {
        d.x0 += gapping.l + bigwide;  d.x1 += gapping.l + bigwide;
        d.y0 += gapping.t;    d.y1 += gapping.t;
    });

    // JOin the tree
    const all_the_mapps = [
        ...base_const.leaves(), ...base_vow.leaves(), ...base_punct.leaves()
    ];

    
    const boxx = svg.selectAll("g")
        .data(all_the_mapps) .enter().append("g") .attr("transform", d => `translate(${d.x0},${d.y0})`) .attr("class", d => `treemap-cell char-${notworking(d.data.name)}`);

    boxx.append("rect")
        .attr("width", d => d.x1 - d.x0) .attr("height", d => d.y1 - d.y0) .attr("fill", d => {

            if (d.parent.data.name === "consonants") return colorScale("consonants");
            if (d.parent.data.name === "vowels") return colorScale("vowels");
            return colorScale("punctuation");
        })
        .attr("stroke", "#666")  .attr("stroke-width", 1)  .attr("class", d => `treemap-rect char-${notworking(d.data.name)}`)   .on("click", function(event, d) {
            
            sankeymapps(d.data.name);
        })

        // thos os where i stop
        .on("mouseover", function(event, d) {
            tooltip.style("opacity", 1)
                .html(`Character: ${d.data.name}<br>Count: ${d.value}`) .style("left", `${event.pageX + 5}px`) .style("top", `${event.pageY - 28}px`);

            
            d3.selectAll(`.char-${notworking(d.data.name)}`)
                .attr("stroke-width", 3).attr("stroke", "gold");

            
            maptohilight(d.data.name);
            
            maptosankhigh(d.data.name);
        })
        .on("mouseout", function() {
            tooltip.style("opacity", 0);

            
            remov_hilight();
        });

    boxx.append("text") .attr("x", d => (d.x1 - d.x0) / 2)  .attr("y", d => (d.y1 - d.y0) / 2) .attr("text-anchor", "middle")  .attr("dy", "0.35em")  .text(d => d.data.name)
        .style("font-size", function(d) {
            const size = Math.min(d.x1 - d.x0, d.y1 - d.y0) / 3;
            return Math.min(size, 12) + "px";
        })
        .style("display", "none");
}

// to select the char from the distrib tree
function maptosankhigh(char) {
    
    const checkelimen = notworking(char);
    const hielmi = d3.select(`.sankey-node.char-${checkelimen}`);
    
    if (!hielmi.empty()) {
        
        hielmi
            .attr("stroke-width", 3) .attr("stroke", "gold");
        
        
        d3.selectAll(".sankey-link")
            .filter(function(d) {
                return d && ((d.source && d.source.name === char) || (d.target && d.target.name === char));
            })
            .attr("stroke", "#a0a0a0") .attr("stroke-opacity", 0.8) .attr("stroke-width", d => Math.max(2, d.width));
    }
}

// reset the highlight
function remov_hilight() {
    
    d3.selectAll(".treemap-rect") .attr("stroke-width", 1).attr("stroke", "#666"); 
    
    d3.selectAll(".sankey-node") .attr("stroke-width", 1) .attr("stroke", "#666");
    
   
    d3.selectAll(".sankey-link") .attr("stroke", "#e0e0e0") .attr("stroke-opacity", 0.5) .attr("stroke-width", d => Math.max(1, d.width));
    
    
    unmaptohilight();
}

// sankey mappings
function sankeymapps(selcar) {
    const sankwide = 580;
    const sankhigh = 400;
    const sankgap = { sankt: 10, sankd: 10, sankr: 60,  sankl: 60 }; 

    const svg = d3.select("#sankey_svg")
        .attr("width", sankwide)  .attr("height", sankhigh);

    svg.selectAll("*").remove();

    const text = d3.select("#wordbox").property("value").toLowerCase();
    
    
    const checkebf = {};
    const checkaft = {};
    let checktotl = 0;
    
    
    for (let i = 0; i < text.length; i++) {
        const chrrr = text[i];
        
        if (chrrr === selcar.toLowerCase()) {
            checktotl++;
            
            
            if (i > 0) {
                const beforeChar = text[i-1];
                if (assortChar(beforeChar)) {  
                    checkebf[beforeChar] = (checkebf[beforeChar] || 0) + 1;
                }
            }
            
            
            if (i < text.length - 1) {
                const afterChar = text[i+1];
                if (assortChar(afterChar)) {  
                    checkaft[afterChar] = (checkaft[afterChar] || 0) + 1;
                }
            }
        }
    }
    
  
    const cntline = [];
    const cntjnt = [];  
    let linenums = 0;
    const linelisting = {};
    
    
    for (const char in checkebf) {
        cntline.push({
            id: linenums, name: char, type: assortChar(char), column: 0
        });
        linelisting[`before_${char}`] = linenums;
        linenums++;
    }
    
    
    cntline.push({
        id: linenums, name: selcar, type: assortChar(selcar), column: 1, value: checktotl 
    });
    const selcarIndex = linenums;
    linenums++;
    
    
    for (const char in checkaft) {
        cntline.push({
            id: linenums, name: char, type: assortChar(char), column: 2
        });
        linelisting[`after_${char}`] = linenums;
        linenums++;
    }
    
    
    for (const char in checkebf) {
        cntjnt.push({
            source: linelisting[`before_${char}`], target: selcarIndex, value: checkebf[char]
        });
    }
    
    
    for (const char in checkaft) {
        cntjnt.push({
            source: selcarIndex, target: linelisting[`after_${char}`], value: checkaft[char]
        });
    }
    
    
    if (cntjnt.length === 0) {
        svg.append("text") .attr("x", sankwide / 2) .attr("y", sankhigh / 2) .attr("text-anchor", "middle") .attr("alignment-baseline", "middle") .text(`No character flow data for '${selcar}'`);
        d3.select("#flow_label").text(`Character flow for '${selcar}'`);
        return;
    }
    
    //this is done
    
    const sankey = d3.sankey()
        .nodeId(d => d.id) .nodeWidth(15) .nodePadding(10) .nodeAlign(d3.sankeyCenter) .extent([[sankgap.sankl, sankgap.sankt], [sankwide - sankgap.sankr, sankhigh - sankgap.sankd]]);
    
    
    const sankeyData = { nodes: cntline, links: cntjnt };
    const { nodes: hielmis, links: sankeyLinks } = sankey(sankeyData);
    
 
    svg.append("g")
        .selectAll("path") .data(sankeyLinks) .enter()  .append("path")  .attr("d", d3.sankeyLinkHorizontal()) .attr("stroke", "#e0e0e0") .attr("stroke-width", d => Math.max(1, d.width))
        .attr("stroke-opacity", 0.5) .attr("fill", "none") .attr("class", function(d) {
            
            return `sankey-link link-source-${notworking(d.source.name)} link-target-${notworking(d.target.name)}`;
        })
        .on("mouseover", function(event, d) { const sleaf = hielmis[d.source.index]; const tleaf = hielmis[d.target.index];
            
            let textintool = "";
            if (sleaf.column === 0 && tleaf.column === 1) {
                textintool = `Character '${sleaf.name}' flows into '${tleaf.name}' ${d.value} times.`;
            } 
            
            else if (sleaf.column === 1 && tleaf.column === 2) {
                textintool = `Character '${sleaf.name}' flows into '${tleaf.name}' ${d.value} times.`;
            }
            
            tooltip.style("opacity", 1) .html(textintool) .style("left", `${event.pageX + 5}px`) .style("top", `${event.pageY - 28}px`);
            
            
            d3.select(this)  .attr("stroke", "#a0a0a0") .attr("stroke-opacity", 0.8) .attr("stroke-width", Math.max(2, d.width));
            
            
            d3.selectAll(".sankey-node")  .filter(n => n.index === d.source.index || n.index === d.target.index) .attr("stroke-width", 3)  .attr("stroke", "gold");
            
            
            d3.selectAll(`.char-${notworking(sleaf.name)}, .char-${notworking(tleaf.name)}`)  .attr("stroke-width", 3) .attr("stroke", "gold");
            
            
            if (sleaf.column === 0 && tleaf.column === 1) {
                maptohilight(sleaf.name);
            } 
            
            else if (sleaf.column === 1 && tleaf.column === 2) {
                maptohilight(tleaf.name);
            }
        })
        .on("mouseout", function() {
            tooltip.style("opacity", 0); remov_hilight(); });
    
    
    const leaf = svg.append("g")
        .selectAll("rect") .data(hielmis) .enter() .append("rect") .attr("x", d => d.x0) .attr("y", d => d.y0) .attr("height", d => d.y1 - d.y0) .attr("width", d => d.x1 - d.x0) .attr("fill", d => colorScale(d.type))
        .attr("stroke", "#666").attr("rx", 3)  .attr("ry", 3) .attr("class", d => `sankey-node char-${notworking(d.name)}`)  .on("click", function(event, d) {
            
            d3.selectAll(`.char-${notworking(d.name)}`)
                .attr("stroke-width", 3) .attr("stroke", "gold");
                           
            maptohilight(d.name);
        })
        .on("mouseover", function(event, d) {
            let textintool = "";
            if (d.column === 0) {
                
                const flowToMiddle = sankeyLinks.find(link => link.source.index === d.index);
                textintool = `Character '${d.name}' flows into '${flowToMiddle.target.name}' ${flowToMiddle.value} times.`;
            } 
            
            
            else if (d.column === 1) {
                
                textintool = `Character '${d.name}' appears ${d.value} times.`;
            } 
            else if (d.column === 2) {
                
                const flowFromMiddle = sankeyLinks.find(link => link.target.index === d.index);
                textintool = `Character '${flowFromMiddle.source.name}' flows into '${d.name}' ${flowFromMiddle.value} times.`;
            }
            
            tooltip.style("opacity", 1)
                .html(textintool)  .style("left", `${event.pageX + 5}px`)   .style("top", `${event.pageY - 28}px`);
            
            
            d3.select(this)
                .attr("stroke-width", 3) .attr("stroke", "gold");
            
            
            d3.selectAll(".sankey-link")
                .filter(link => link.source.index === d.index || link.target.index === d.index) .attr("stroke", "#a0a0a0") .attr("stroke-opacity", 0.8)   .attr("stroke-width", link => Math.max(2, link.width));
            
            
            d3.selectAll(`.char-${notworking(d.name)}`)
                .attr("stroke-width", 3) .attr("stroke", "gold");
            
            
            maptohilight(d.name);
        })
        .on("mouseout", function() {
            tooltip.style("opacity", 0); remov_hilight();
        });
    
    
    svg.append("g")
        .selectAll("text") .data(hielmis) .enter() .append("text") .attr("x", d => {
            if (d.column === 0) return d.x1 + 6;
            else if (d.column === 1) return (d.x0 + d.x1) / 2;
            else return d.x0 - 6;
        })
        .attr("y", d => (d.y1 + d.y0) / 2) .attr("dy", "0.35em") .attr("text-anchor", d => {
            if (d.column === 0) return "start";
            else if (d.column === 1) return "middle";
            else return "end";
        })
        .text(d => d.name) .style("font-size", "12px");
    
    
    d3.select("#flow_label").text(`Character flow for '${selcar}'`);
}

// highlight the textbox need to selct the colour
function maptohilight(char) {
    const hightext = document.getElementById("wordbox");
    const seetext = hightext.value;
    
    
    const boxx = document.createElement("div");
    boxx.classList.add("highlight-container");
    const checkelimen = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


    const rgx = new RegExp(checkelimen, "gi");
    const colourtext = seetext.replace(rgx, match => `<span class="highlight">${match}</span>`);

    boxx.innerHTML = colourtext;

    
    hightext.parentNode.insertBefore(boxx, hightext);
    hightext.style.display = "none";
    hightext.originalContent = seetext;
}

// highlight has to go
function unmaptohilight() {
    const boxtext = document.getElementById("wordbox");
    const box2 = document.querySelector(".highlight-container");
    
    if (box2) {
        
        boxtext.style.display = "";
        box2.parentNode.removeChild(box2);
    }
}

// reloading the page so it will be clearedd
window.addEventListener("load", function() {
    
    d3.select("button").on("click", function() 
    {
        const retext = d3.select("#wordbox").property("value");
        if (retext.trim() === "") {
            alert("Please enter some text before submitting.");
            return;
        }
        
        const ing = countChra(retext);
        createTreemap(ing);
        d3.select("#sankey_svg").selectAll("*").remove();
        d3.select("#flow_label").retext("Character flow for ...");
    });
    
    
    d3.select("#wordbox").on("input", function() {
        unmaptohilight();
    });
});