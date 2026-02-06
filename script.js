// Dark / Light Mode (uses class 'dark' defined in CSS)
const modeBtn = document.getElementById('mode');
function applyTheme(isDark){
	if(isDark) document.body.classList.add('dark');
	else document.body.classList.remove('dark');
	if(modeBtn) modeBtn.textContent = isDark ? '☀️' : '🌙';
}

// load saved preference
const saved = localStorage.getItem('theme');
applyTheme(saved === 'dark');

if(modeBtn){
	modeBtn.addEventListener('click', () => {
		const isDark = !document.body.classList.contains('dark');
		applyTheme(isDark);
		localStorage.setItem('theme', isDark ? 'dark' : 'light');
	});
}

// Download CV - prefer html2pdf, fallback to jsPDF text export
window.downloadCV = function(){
	try{
		if(window.html2pdf){
			// better approach: render to canvas with html2canvas then add image to jsPDF
			const element = document.getElementById('cv') || document.body;
			console.log('Preparing PDF from element:', element);
			const deviceScale = window.devicePixelRatio || 1;
			const scale = Math.min(6, Math.max(2, Math.round(deviceScale * 3)));

			const tryCanvasExport = () => {
				if(!window.html2canvas){
					return Promise.reject(new Error('html2canvas not available'));
				}
				// Wait for fonts and images to be ready to avoid blank/partial rendering
				return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())
					.then(() => new Promise((resolve, reject) => {
						// small timeout to allow layout settle
						setTimeout(() => {
							window.html2canvas(element, { scale: scale, useCORS: true, allowTaint: false, logging: false })
								.then(resolve)
								.catch(reject);
						}, 300);
					}));
			};

			tryCanvasExport()
				.then(canvas => {
					const imgData = canvas.toDataURL('image/jpeg', 1.0);
					if(window.jspdf && window.jspdf.jsPDF){
						const pdf = new window.jspdf.jsPDF('p','mm','a4');
						const pageWidth = 210; const pageHeight = 297; // mm
						const margin = 10; const pdfWidth = pageWidth - margin*2;
						const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
						pdf.addImage(imgData, 'JPEG', margin, margin, pdfWidth, pdfHeight);
						pdf.save('Zain_Ul_Abideen_CV.pdf');
					}else{
						// fallback to html2pdf if jsPDF not available
						const opt = { margin: 10, filename: 'Zain_Ul_Abideen_CV.pdf' };
						return html2pdf().set(opt).from(element).save();
					}
				})
				.catch(err => {
					console.warn('Canvas export failed, falling back to html2pdf:', err);
					// fallback to html2pdf standard flow
					try{
						const opt = {
							margin: 10,
							filename: 'Zain_Ul_Abideen_CV.pdf',
							image: { type: 'jpeg', quality: 1 },
							html2canvas: { scale: scale, useCORS: true, logging: false },
							jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
						};
						html2pdf().set(opt).from(element).save();
					}catch(e){
						console.error('html2pdf fallback failed:', e);
						alert('PDF generation failed. See console for details.');
					}
				});
			return;
		}

		// fallback: simple text export using jsPDF if available
		if(window.jspdf && window.jspdf.jsPDF){
			const { jsPDF } = window.jspdf;
			const pdf = new jsPDF();
			const text = document.body.innerText || '';
			const lines = pdf.splitTextToSize(text, 180);
			pdf.text(lines, 10, 10);
			pdf.save('Zain_Ul_Abideen_CV.pdf');
			return;
		}

		alert('PDF export is not available. Please ensure html2pdf or jsPDF is loaded.');
	}catch(err){
		console.error('Download CV error:', err);
		alert('An error occurred while generating the PDF. Open console for details.');
	}
};
