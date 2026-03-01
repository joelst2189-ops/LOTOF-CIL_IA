import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePalpitesPDF = async (palpites, filtro = 'todos') => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 15;
    const margin = 12;
    const contentWidth = pageWidth - (margin * 2);

    // Cores
    const headerColor = [102, 126, 234]; // Roxo
    const accentColor = [118, 75, 162]; // Roxo escuro
    const altaConfiancaColor = [72, 187, 120]; // Verde
    const textColor = [51, 51, 51]; // Cinza escuro

    // Função para adicionar página se necessário
    const checkPageBreak = (neededSpace = 40) => {
        if (yPosition + neededSpace > pageHeight - 10) {
            doc.addPage();
            yPosition = 15;
            return true;
        }
        return false;
    };

    // HEADER
    doc.setFillColor(...headerColor);
    doc.rect(0, 0, pageWidth, 30, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('🎯 PALPITES LOTOFÁCIL', pageWidth / 2, 12, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Análise Estatística Inteligente', pageWidth / 2, 22, { align: 'center' });

    yPosition = 35;

    // INFO GERAL
    doc.setTextColor(...textColor);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const infoTexto = `Gerado em: ${dataAtual} | Baseado em: Últimos 10 sorteios | Concurso anterior: 3618`;
    doc.text(infoTexto, margin, yPosition);

    yPosition += 8;

    // ESTATÍSTICAS GERAIS
    doc.setFillColor(245, 247, 250);
    doc.rect(margin, yPosition - 3, contentWidth, 20, 'F');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...headerColor);
    doc.text('ESTATÍSTICAS GERAIS', margin + 3, yPosition + 2);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...textColor);
    const stats = [
        { label: 'Soma Média:', value: '191' },
        { label: 'Repetidos Média:', value: '9.1' },
        { label: 'Primos Média:', value: '5.1' },
        { label: 'Fibonacci Média:', value: '4.2' }
    ];

    let statX = margin + 3;
    stats.forEach(stat => {
        doc.text(`${stat.label} ${stat.value}`, statX, yPosition + 12);
        statX += contentWidth / 4;
    });

    yPosition += 25;

    // PALPITES
    const palpitesParaExibir = filtro === 'alta'
        ? palpites.filter(p => p.repetidos_3618 === 10)
        : palpites;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...headerColor);
    doc.text(`PALPITES (${palpitesParaExibir.length})`, margin, yPosition);

    yPosition += 8;

    // Desenhar cada palpite
    palpitesParaExibir.forEach((palpite, index) => {
        checkPageBreak(50);

        const isAltaConfianca = palpite.repetidos_3618 === 10;

        // Background do palpite
        const bgColor = isAltaConfianca ? [230, 245, 237] : [250, 250, 250];
        doc.setFillColor(...bgColor);
        doc.rect(margin, yPosition, contentWidth, 45, 'F');

        // Borda
        const borderColor = isAltaConfianca ? altaConfiancaColor : [200, 200, 200];
        doc.setDrawColor(...borderColor);
        doc.setLineWidth(1);
        doc.rect(margin, yPosition, contentWidth, 45);

        // Número do jogo
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...headerColor);
        doc.text(`JOGO ${palpite.id}`, margin + 3, yPosition + 5);

        // Badge de alta confiança
        if (isAltaConfianca) {
            doc.setFillColor(...altaConfiancaColor);
            doc.rect(margin + 28, yPosition + 1, 25, 5, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.text('⭐ ALTA CONFIANÇA', margin + 30, yPosition + 4.5);
        }

        // Números do palpite
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...textColor);

        const numerosTexto = palpite.numeros.join(' - ');
        const lines = doc.splitTextToSize(numerosTexto, contentWidth - 6);
        doc.text(lines, margin + 3, yPosition + 13);

        // Estatísticas do palpite em tabela
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');

        const stats = [
            { label: 'Soma:', value: palpite.soma.toString() },
            { label: 'Imp/Par:', value: `${palpite.impares}/${palpite.pares}` },
            { label: 'Primos:', value: palpite.primos.toString() },
            { label: 'Fib:', value: palpite.fibonacci.toString() },
            { label: 'Mult.3:', value: palpite.multiplos_3.toString() },
            { label: 'Mold/Cen:', value: `${palpite.moldura}/${palpite.centro}` },
            { label: 'Seq.:', value: palpite.max_sequencia.toString() },
            { label: 'Rep.:', value: palpite.repetidos_3618.toString() }
        ];

        let statX = margin + 3;
        let statY = yPosition + 32;

        stats.forEach((stat, i) => {
            // Fundo alternado
            if (i % 2 === 0) {
                doc.setFillColor(240, 240, 240);
                doc.rect(statX - 1, statY - 3, 13, 5, 'F');
            }

            doc.setTextColor(...textColor);
            doc.text(`${stat.label}`, statX, statY - 1);
            doc.setFont('helvetica', 'bold');
            doc.text(stat.value, statX + 9, statY - 1);
            doc.setFont('helvetica', 'normal');

            statX += 16;
            if (statX > margin + contentWidth - 20) {
                statX = margin + 3;
                statY += 5;
            }
        });

        yPosition += 50;
    });

    // FOOTER
    checkPageBreak(20);
    yPosition = pageHeight - 15;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);

    doc.text('LotoFácil Analysis System v1.0', pageWidth / 2, yPosition, { align: 'center' });
    doc.text('Desenvolvido com ❤️ usando Python + React', pageWidth / 2, yPosition + 5, { align: 'center' });
    doc.text(`Página ${doc.internal.getNumberOfPages()}`, pageWidth / 2, yPosition + 10, { align: 'center' });

    // Salvar PDF
    const hoje = new Date().toISOString().split('T')[0];
    doc.save(`Palpites_Lotofacil_${hoje}.pdf`);
};

export const generatePalpitesHTML = (palpites, filtro = 'todos') => {
    const palpitesParaExibir = filtro === 'alta'
        ? palpites.filter(p => p.repetidos_3618 === 10)
        : palpites;

    let html = `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Palpites Lotofácil</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                body {
                    font-family: 'Arial', sans-serif;
                    background: #f5f5f5;
                    padding: 20px;
                }
                .container {
                    max-width: 800px;
                    margin: 0 auto;
                    background: white;
                    padding: 30px;
                }
                header {
                    text-align: center;
                    margin-bottom: 30px;
                    border-bottom: 3px solid #667eea;
                    padding-bottom: 15px;
                }
                h1 {
                    color: #667eea;
                    font-size: 28px;
                    margin-bottom: 5px;
                }
                .subtitle {
                    color: #666;
                    font-size: 14px;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 15px;
                    margin-bottom: 30px;
                }
                .stat-box {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 15px;
                    border-radius: 8px;
                    text-align: center;
                }
                .stat-box .label {
                    font-size: 12px;
                    opacity: 0.9;
                }
                .stat-box .value {
                    font-size: 22px;
                    font-weight: bold;
                    margin-top: 5px;
                }
                .palpites-list {
                    display: grid;
                    gap: 20px;
                }
                .palpite-card {
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 15px;
                    page-break-inside: avoid;
                }
                .palpite-card.alta-confianca {
                    border-color: #48bb78;
                    background: rgba(72, 187, 120, 0.05);
                }
                .palpite-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                    border-bottom: 2px solid #f0f0f0;
                    padding-bottom: 10px;
                }
                .palpite-numero {
                    font-size: 16px;
                    font-weight: bold;
                    color: #667eea;
                }
                .badge {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 4px 10px;
                    border-radius: 15px;
                    font-size: 11px;
                    font-weight: bold;
                }
                .badge.alta {
                    background: #48bb78;
                }
                .numeros {
                    background: #f9f9f9;
                    padding: 12px;
                    border-radius: 6px;
                    margin-bottom: 12px;
                    font-weight: bold;
                    text-align: center;
                    font-size: 13px;
                    letter-spacing: 2px;
                }
                .stats-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 12px;
                }
                .stats-table th {
                    background: #f0f0f0;
                    padding: 6px;
                    text-align: left;
                    font-weight: bold;
                    border-bottom: 1px solid #ddd;
                }
                .stats-table td {
                    padding: 6px;
                    border-bottom: 1px solid #f0f0f0;
                }
                .stats-table tr:nth-child(even) {
                    background: #f9f9f9;
                }
                @media print {
                    body {
                        padding: 0;
                    }
                    .container {
                        padding: 20px;
                    }
                    .palpite-card {
                        page-break-inside: avoid;
                    }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <header>
                    <h1>🎯 PALPITES LOTOFÁCIL</h1>
                    <p class="subtitle">Análise Estatística Inteligente dos Últimos 10 Sorteios</p>
                </header>

                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="label">Soma Média</div>
                        <div class="value">191</div>
                    </div>
                    <div class="stat-box">
                        <div class="label">Repetidos</div>
                        <div class="value">9.1</div>
                    </div>
                    <div class="stat-box">
                        <div class="label">Primos</div>
                        <div class="value">5.1</div>
                    </div>
                    <div class="stat-box">
                        <div class="label">Fibonacci</div>
                        <div class="value">4.2</div>
                    </div>
                </div>

                <div class="palpites-list">
    `;

    palpitesParaExibir.forEach((palpite) => {
        const isAltaConfianca = palpite.repetidos_3618 === 10;
        html += `
                    <div class="palpite-card ${isAltaConfianca ? 'alta-confianca' : ''}">
                        <div class="palpite-header">
                            <span class="palpite-numero">JOGO ${palpite.id}</span>
                            ${isAltaConfianca ? '<span class="badge alta">⭐ ALTA CONFIANÇA</span>' : ''}
                        </div>
                        <div class="numeros">${palpite.numeros.join(' - ')}</div>
                        <table class="stats-table">
                            <tr>
                                <th>Soma</th>
                                <th>Imp/Par</th>
                                <th>Primos</th>
                                <th>Fibonacci</th>
                                <th>Múlt.3</th>
                                <th>Mold/Cen</th>
                                <th>Seq.</th>
                                <th>Rep.</th>
                            </tr>
                            <tr>
                                <td>${palpite.soma}</td>
                                <td>${palpite.impares}/${palpite.pares}</td>
                                <td>${palpite.primos}</td>
                                <td>${palpite.fibonacci}</td>
                                <td>${palpite.multiplos_3}</td>
                                <td>${palpite.moldura}/${palpite.centro}</td>
                                <td>${palpite.max_sequencia}</td>
                                <td>${palpite.repetidos_3618}</td>
                            </tr>
                        </table>
                    </div>
        `;
    });

    html += `
                </div>

                <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #999; font-size: 12px;">
                    <p>LotoFácil Analysis System v1.0</p>
                    <p>Desenvolvido com ❤️ usando Python + React</p>
                </footer>
            </div>
        </body>
        </html>
    `;

    return html;
};
