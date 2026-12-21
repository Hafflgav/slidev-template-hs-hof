// Mermaid calculates with these values (contrast colours), so they have to be
// literals: CSS variables would not be resolved here. The values match the
// tokens in styles/theme.css.
export default () => ({
  theme: 'base',
  // Flat shapes without shadows or gradients, as on the website.
  look: 'classic',
  themeVariables: {
    primaryColor: '#F0F5F8',
    primaryBorderColor: '#000000',
    primaryTextColor: '#000000',
    secondaryColor: '#FFFFFF',
    secondaryBorderColor: '#000000',
    tertiaryColor: '#FFFFFF',
    tertiaryBorderColor: '#000000',
    lineColor: '#000000',
    edgeLabelBackground: '#FFFFFF',
    noteBkgColor: '#FECE00',
    noteBorderColor: '#000000',
    noteTextColor: '#000000',
    // Pie charts: at most four slices, all readable with black text.
    pie1: '#FECE00',
    pie2: '#0BDA7D',
    pie3: '#EE0D1E',
    pie4: '#F0F5F8',
    pieOpacity: '1',
    pieSectionTextColor: '#000000',
    pieStrokeColor: '#000000',
    pieOuterStrokeColor: '#000000',
    useGradient: false,
    dropShadow: 'none',
    fontFamily: '\'Source Sans 3\', sans-serif',
    // Diagrams are usually scaled down; 20 px end up as about 16 px on the slide.
    fontSize: '20px',
  },
})
