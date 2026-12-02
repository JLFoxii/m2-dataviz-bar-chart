const w = 1000;
const h = 500;
const margin = { top: 20, right: 25, bottom: 60, left: 85 };
const width = w - margin.left - margin.right;
const height = h - margin.top - margin.bottom;

const svg = d3.select("#chart")
  .append("svg")
  .attr("width", w)
  .attr("height", h)
  .attr("viewBox", [0, 0, w, h]);

const graph = svg.append("g")
  .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

const tooltip = d3.select("#tooltip");

d3.json("GDP-data.json").then(json => {
  const data = json.data;
  const dates = data.map(d => new Date(d[0]));

  // Echelles : les dates sur X et le PIB sur Y
  const xScale = d3.scaleUtc()
    .domain([dates[0], d3.utcMonth.offset(dates[dates.length - 1], 3)])
    .range([0, width]);

  const yScale = d3.scaleLinear()
    .domain([0, d3.max(data, d => d[1])])
    .nice()
    .range([height, 0]);

  const xAxis = d3.axisBottom(xScale)
    .ticks(d3.utcYear.every(5))
    .tickFormat(d3.utcFormat("%Y"));

  const yAxis = d3.axisLeft(yScale);

  graph.append("g")
    .attr("id", "x-axis")
    .attr("transform", "translate(0," + height + ")")
    .call(xAxis);

  graph.append("g")
    .attr("id", "y-axis")
    .call(yAxis);

  svg.append("text")
    .attr("x", w / 2)
    .attr("y", h - 15)
    .attr("text-anchor", "middle")
    .text("Year");

  svg.append("text")
    .attr("transform", "translate(20," + h / 2 + ") rotate(-90)")
    .attr("text-anchor", "middle")
    .text("GDP (billions of dollars)");

  // Une barre pour chaque trimestre
  graph.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("data-date", d => d[0])
    .attr("data-gdp", d => d[1])
    .attr("x", d => xScale(new Date(d[0])))
    .attr("y", d => yScale(d[1]))
    .attr("width", width / data.length - 0.4)
    .attr("height", d => height - yScale(d[1]))
    .on("mouseover", (event, d) => {
      tooltip.attr("data-date", d[0])
        .style("visibility", "visible")
        .style("opacity", 1)
        .html(d[0] + "<br>GDP : $" + d3.format(",.1f")(d[1]) + " billion");
      moveTooltip(event);
    })
    .on("mousemove", moveTooltip)
    .on("mouseout", () => {
      tooltip.style("visibility", "hidden").style("opacity", 0);
    });
}).catch(() => {
  d3.select("#chart").text("Unable to load GDP data.");
});

// On place le tooltip juste a cote de la souris
function moveTooltip(event) {
  const rect = tooltip.node().getBoundingClientRect();
  let x = event.clientX + 12;
  let y = event.clientY + 12;

  if (x + rect.width > window.innerWidth) x = event.clientX - rect.width - 12;
  if (y + rect.height > window.innerHeight) y = event.clientY - rect.height - 12;

  tooltip.style("left", Math.max(0, x) + "px")
    .style("top", Math.max(0, y) + "px");
}
