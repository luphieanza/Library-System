import { QRCodeService } from "../services/QRCodeService.js";

/**
 * PaymentModal — modal dialog untuk memilih dan memproses pembayaran.
 */
export class PaymentModal {
  private modalEl: HTMLDialogElement | null = null;
  private qrService: QRCodeService;

  constructor() {
    this.qrService = new QRCodeService();
  }

  /**
   * Tampilkan modal pembayaran.
   */
  show(
    totalAmount: number,
    transactionCode: string,
    memberPoints: number,
    onConfirm: (paymentMethod: string, pointsToRedeem: number, paymentData?: any) => void
  ): void {
    this.modalEl = document.createElement("dialog");
    this.modalEl.id = "payment-modal";
    this.modalEl.innerHTML = `
      <article>
        <header>
          <button aria-label="Close" class="close" id="btn-close-modal"></button>
          Pilih Metode Pembayaran Denda
        </header>
        
        <div style="margin-bottom: 2rem;">
          <h3>Total: Rp ${totalAmount.toLocaleString("id-ID")}</h3>
          <p>Kode Trx: ${transactionCode}</p>
        </div>

        <!-- Redeem Points -->
        <details style="margin-bottom: 1rem; border: 1px solid var(--pico-color-jade-500); padding: 0.5rem; border-radius: 4px;">
          <summary style="color: var(--pico-color-jade-500); font-weight: bold;">Gunakan Poin (Saldo: ${memberPoints})</summary>
          <label>
            Poin yang Ingin Diredeem
            <input type="number" id="redeem-points" min="0" max="${Math.min(memberPoints, totalAmount)}" value="0" />
          </label>
          <p><small>1 Poin = Rp 1. Anda tidak bisa redeem lebih dari saldo poin atau total denda.</small></p>
        </details>

        <div class="grid">
          <p>Pilih metode pembayaran:</p>
          
          <!-- Cash Payment -->
          <details open>
            <summary>Tunai (Cash)</summary>
            <label>
              Uang Diterima (Rp)
              <input type="number" id="cash-received" min="0" placeholder="Masukkan jumlah uang" />
            </label>
            <p id="cash-change" style="font-weight: bold;"></p>
            <button id="btn-pay-cash" class="contrast">Bayar Tunai</button>
          </details>

          <!-- QRIS Payment -->
          <details id="details-qris">
            <summary>QRIS</summary>
            <div id="qris-content" style="text-align: center;">
              <button id="btn-pay-qris" style="margin-top: 1rem;">Generate QRIS</button>
            </div>
          </details>
          
          <!-- USD Payment -->
          <details>
            <summary>E-Wallet (USD)</summary>
            <button id="btn-pay-usd">Konfirmasi Bayar USD</button>
          </details>
        </div>

        <footer>
          <button id="btn-cancel-payment" class="outline secondary">Batal</button>
        </footer>
      </article>
    `;

    document.body.appendChild(this.modalEl);
    this.modalEl.showModal();

    // Bind Events
    const cashInput = this.modalEl.querySelector("#cash-received") as HTMLInputElement;
    const cashChange = this.modalEl.querySelector("#cash-change") as HTMLElement;

    cashInput.addEventListener("input", () => {
      const received = Number(cashInput.value);
      const redeemed = getRedeemedPoints();
      const finalPayable = totalAmount - redeemed;
      
      if (received >= finalPayable) {
        const change = received - finalPayable;
        cashChange.textContent = `Kembalian: Rp ${change.toLocaleString("id-ID")}`;
        cashChange.style.color = "green";
      } else {
        cashChange.textContent = "Uang belum cukup";
        cashChange.style.color = "red";
      }
    });

    const getRedeemedPoints = () => Number((this.modalEl!.querySelector("#redeem-points") as HTMLInputElement).value);

    // Pay Cash
    this.modalEl.querySelector("#btn-pay-cash")!.addEventListener("click", () => {
      const redeemed = getRedeemedPoints();
      const finalPayable = totalAmount - redeemed;
      const received = Number(cashInput.value);
      if (received < finalPayable && finalPayable > 0) {
        alert("Uang tunai tidak cukup!");
        return;
      }
      this.close();
      onConfirm("CASH", redeemed, { cashReceived: received });
    });

    // Pay QRIS
    this.modalEl.querySelector("#btn-pay-qris")!.addEventListener("click", async () => {
      const redeemed = getRedeemedPoints();
      const finalPayable = totalAmount - redeemed;
      
      const qrUrl = await this.qrService.generateQR(transactionCode);
      const qrisContent = document.getElementById("qris-content")!;
      qrisContent.innerHTML = `
        <div style="text-align: center;">
          <img src="${qrUrl}" alt="QRIS" width="200" height="200" />
          <p>Scan untuk membayar Rp ${finalPayable.toLocaleString("id-ID")}</p>
          <button id="btn-qris-done" class="primary">Saya Sudah Bayar</button>
        </div>
      `;
      qrisContent.style.display = "block";

      document.getElementById("btn-qris-done")!.addEventListener("click", () => {
        this.close();
        onConfirm("QRIS", redeemed, { referenceId: "QR-" + Date.now() });
      });
    });

    // Pay USD
    this.modalEl.querySelector("#btn-pay-usd")!.addEventListener("click", async () => {
      const redeemed = getRedeemedPoints();
      const finalPayable = totalAmount - redeemed;

      const rate = await this.currencyService.getUSDRate();
      const usdAmount = (finalPayable / rate).toFixed(2);
      
      const confirmUsd = confirm(`Gunakan saldo e-Wallet USD Anda?\nTotal: $${usdAmount} (Rate: Rp ${rate.toLocaleString("id-ID")})`);
      if (confirmUsd) {
        this.close();
        onConfirm("USD", redeemed, { usdRate: rate, usdAmount: Number(usdAmount) });
      }
    });

    // Cancel
    this.modalEl.querySelector("#btn-cancel-payment")!.addEventListener("click", () => {
      this.close();
    });
    
    this.modalEl.querySelector("#btn-close-modal")!.addEventListener("click", () => {
        this.close();
    });
  }

  close(): void {
    if (this.modalEl) {
      this.modalEl.close();
      this.modalEl.remove();
      this.modalEl = null;
    }
  }
}
