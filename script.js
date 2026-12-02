const width = 1040;
const height = 510;
const margin = { top: 20, right: 24, bottom: 60, left: 91 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;
const tooltip = d3.select("#tooltip");
const formatValue = d3.format(",.1f");

d3.json("GDP-data.json").then(({ data }) => {
  const values = data.map(([date, gdp]) => ({
    date,
    time: d3.utcParse("%Y-%m-%d")(date),
    gdp
  }));

  // Each observation corresponds to a quarter.
  const end = d3.utcMonth.offset(values[values.length - 1].time, 3);
  const x = d3.scaleUtc()
    .domain([values[0].time, end])
    .range([0, plotWidth]);
  const y = d3.scaleLinear()
    .domain([0, d3.max(values, d => d.gdp)])
    .nice()
    .range([plotHeight, 0]);

  const svg = d3.select("#chart").append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", [0, 0, width, height])
    .attr("aria-label", "Bar chart of US GDP from 1947 to 2015");

  const plot = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  plot.append("g").attr("class", "grid")
    .attr("aria-hidden", "true")
    .call(d3.axisLeft(y).ticks(8).tickSize(-plotWidth).tickFormat(""));

  plot.append("g")
    .attr("id", "x-axis")
    .attr("transform", `translate(0,${plotHeight})`)
    .call(d3.axisBottom(x).ticks(d3.utcYear.every(5)).tickFormat(d3.utcFormat("%Y")));

  plot.append("g")
    .attr("id", "y-axis")
    .call(d3.axisLeft(y).ticks(8).tickFormat(d3.format(",")));

  svg.append("text").attr("class", "axis-label")
    .attr("x", margin.left + plotWidth / 2)
    .attr("y", height - 14)
    .attr("text-anchor", "middle")
    .text("Year");

  svg.append("text").attr("class", "axis-label")
    .attr("transform", `translate(19,${margin.top + plotHeight / 2}) rotate(-90)`)
    .attr("text-anchor", "middle")
    .text("GDP (billions of US dollars)");

  function moveTooltip(event, bar) {
    const rect = bar.getBoundingClientRect();
    const px = event.type === "focus" ? rect.left + rect.width / 2 : event.clientX;
    const py = event.type === "focus" ? rect.top : event.clientY;
    const box = tooltip.node().getBoundingClientRect();
    const left = px + 14 + box.width > window.innerWidth ? px - box.width - 14 : px + 14;
    const top = py + 14 + box.height > window.innerHeight ? py - box.height - 14 : py + 14;
    tooltip.style("left", Math.max(5, left) + "px")
      .style("top", Math.max(5, top) + "px");
  }

  function showTooltip(event, d) {
    const quarter = Math.floor(d.time.getUTCMonth() / 3) + 1;
    tooltip.attr("data-date", d.date).attr("aria-hidden", "false")
      .html(`<strong>${d.time.getUTCFullYear()} · Q${quarter}</strong>$ ${formatValue(d.gdp)} billion`)
      .style("visibility", "visible").style("opacity", 1);
    moveTooltip(event, this);
  }

  function hideTooltip() {
    tooltip.attr("aria-hidden", "true").style("visibility", "hidden").style("opacity", 0);
  }

  plot.selectAll("rect.bar").data(values).join("rect")
    .attr("class", "bar")
    .attr("data-date", d => d.date)
    .attr("data-gdp", d => d.gdp)
    .attr("x", d => x(d.time))
    .attr("y", d => y(d.gdp))
    .attr("width", d => Math.max(1, x(d3.utcMonth.offset(d.time, 3)) - x(d.time) - 0.35))
    .attr("height", d => plotHeight - y(d.gdp))
    .attr("tabindex", 0)
    .attr("aria-label", d => `${d.date}: ${formatValue(d.gdp)} billion US dollars`)
    .on("mouseover", showTooltip)
    .on("mousemove", function(event) { moveTooltip(event, this); })
    .on("mouseout", hideTooltip)
    .on("focus", showTooltip)
    .on("blur", hideTooltip);

  d3.select("#status").remove();
}).catch(error => {
  d3.select("#status").text("Unable to load GDP data.");
  console.error(error);
});
