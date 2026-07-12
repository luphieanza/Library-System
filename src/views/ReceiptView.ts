import { CurrencyService } from "../services/CurrencyService.js";

/**
 * ReceiptView — tampilkan struk pembayaran dalam modal.
 */
export class ReceiptView {
  show(receiptData: any): void {
    const modal = document.createElement("dialog");
    modal.innerHTML = `
      <article style="min-width: 350px; font-family: monospace;">
        <header style="text-align: center;">
          <h3>PERPUSTAKAAN SISTEM</h3>
          <small>Struk Pengembalian Buku</small>
        </header>

        <div style="border-top: 2px dashed; border-bottom: 2px dashed; padding: 1rem 0;">
        <div id="receipt-content" style="font-family: monospace; padding: 1rem; border: 1px dashed var(--pico-color-zinc-400); margin-bottom: 1rem;">
          <h4 style="text-align: center; margin-bottom: 1rem;">PERPUSTAKAAN DIGITAL</h4>
          <p>
            Trx ID: ${receiptData.loanId}<br>
            Tanggal: ${new Date(receiptData.returnDate).toLocaleString("id-ID")}
          </p>
          <hr>
          <p>
            Subtotal Denda: Rp ${receiptData.fine?.toLocaleString("id-ID")}<br>
            Diskon Tier: -Rp ${(receiptData.discountAmount || 0).toLocaleString("id-ID")}<br>
            Poin Digunakan: -Rp ${(receiptData.pointsRedeemed || 0).toLocaleString("id-ID")}<br>
            Metode: ${receiptData.paymentMethod || "NONE"}
          </p>
          <hr>
          <p style="font-weight: bold;">
            TOTAL BAYAR: Rp ${(receiptData.fine - (receiptData.discountAmount || 0) - (receiptData.pointsRedeemed || 0)).toLocaleString("id-ID")}
          </p>
          ${receiptData.changeAmount ? `<p>Kembalian: Rp ${receiptData.changeAmount.toLocaleString("id-ID")}</p>` : ""}
          <p style="text-align: center; margin-top: 1rem; font-size: 0.9em; color: var(--pico-color-jade-600);">
            +${receiptData.pointsEarned || 0} Poin Didapatkan
          </p>
        </div>

        <div style="padding-top: 0.5rem; margin-top: 0.5rem;">
          <p id="receipt-usd" style="font-size: 0.85rem; color: gray;"></p>
        </div>

        <footer style="text-align: center;">
          <small>Terima kasih!</small>
          <br><br>
          <button id="btn-show-usd" class="outline" style="font-size: 0.8rem; padding: 0.2rem 0.5rem;">
            Show in USD
          </button>
          <button id="btn-close-receipt">Tutup</button>
        </footer>
      </article>
    `;

    document.body.appendChild(modal);
    modal.showModal();

    modal.querySelector("#btn-close-receipt")!.addEventListener("click", () => {
      modal.close();
      modal.remove();
    });

    // USD button
    modal.querySelector("#btn-show-usd")!.addEventListener("click", async () => {
      const usdEl = modal.querySelector("#receipt-usd") as HTMLElement;
      usdEl.textContent = "Fetching exchange rate...";
      
      try {
        const currencyService = new CurrencyService();
        const rate = await currencyService.getUSDRate();
        const fineAmount = receiptData.fine || 0;
        const usdAmount = (fineAmount * rate).toFixed(2);
        usdEl.textContent = `≈ USD ${usdAmount}`;
      } catch (err) {
        usdEl.textContent = "Gagal mengambil kurs";
      }
    });
  }
}
