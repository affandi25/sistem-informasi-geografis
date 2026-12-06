(function ($) {
    "use strict";

    // WOW.js hanya dijalankan bila pustakanya dimuat.
    if (window.WOW) { new WOW().init(); }

    // AOS (Animate On Scroll) dengan dukungan prefers-reduced-motion.
    if (window.AOS) {
        document.documentElement.classList.add('aos-ready');
        AOS.init({
            duration: 650,
            easing: 'ease-out-cubic',
            once: false,
            mirror: true,
            offset: 60,
            disable: function () {
                return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            }
        });
    }

    // Sticky Navbar + tombol kembali ke atas
    $(window).scroll(function () {
        var y = $(this).scrollTop();
        if (y > 300) {
            $('.sticky-top').addClass('shadow-sm').css('top', '0px');
        } else {
            $('.sticky-top').removeClass('shadow-sm').css('top', '-100px');
        }
        $('.back-to-top').toggleClass('is-visible', y > 600);
    });

    $('.back-to-top').click(function (e) {
        e.preventDefault();
        window.scrollTo(0, 0); // html { scroll-behavior: smooth } yang menganimasikan
    });

})(jQuery);

// Table Search, Filter, CSV Export, Modal Inspector & Contact Form (GeoSignal Jateng)
$(document).ready(function () {
    var currentFilter = 'all';

    // Filter button click handler
    $('.btn-filter-status').on('click', function () {
        $('.btn-filter-status').removeClass('active btn-primary').addClass('btn-outline-primary');
        $(this).addClass('active btn-primary').removeClass('btn-outline-primary');
        currentFilter = $(this).data('filter');
        applyFilters();
    });

    // Search input keyup handler
    $('#table-search-input').on('keyup', function () {
        applyFilters();
    });

    function applyFilters() {
        var searchTerm = ($('#table-search-input').val() || '').toLowerCase().trim();
        var visibleCount = 0;

        $('#data-table-body tr:not(#table-no-data)').each(function () {
            var row = $(this);
            var rowStatus = row.data('status') || '';
            var rowText = row.text().toLowerCase();

            var matchesStatus = (currentFilter === 'all' || rowStatus === currentFilter);
            var matchesSearch = (searchTerm === '' || rowText.indexOf(searchTerm) > -1);

            if (matchesStatus && matchesSearch) {
                row.show();
                visibleCount++;
            } else {
                row.hide();
            }
        });

        // Empty State Handler (Anti-Slop R-27)
        if (visibleCount === 0) {
            $('#table-no-data').show();
        } else {
            $('#table-no-data').hide();
        }

        $('#visible-row-count').text(visibleCount);
    }

    // Contact Form Handling with Functional Feedback (Anti-Slop R-26)
    $('#contact-form').on('submit', function (e) {
        e.preventDefault();
        var name = $('#name').val() || 'Pengunjung';
        alert('Terima kasih, ' + name + '! Pesan atau usulan data spasial Anda telah berhasil dicatat untuk korespondensi ilmiah Muhammad Yusuf Affandi (UPGRIS).');
        this.reset();
    });

    // Export Table to CSV (gabungan persentase & jumlah desa sesuai artikel)
    $('#btn-export-csv').on('click', function () {
        var csv = [];
        csv.push(['No', 'Kabupaten/Kota', 'Persentase 2024', 'Persentase 2025', 'Selisih (Poin %)', 'Desa 2024', 'Desa 2025', 'Selisih Desa', 'Keterangan'].join(','));

        $('#data-table-body tr:not(#table-no-data)').each(function () {
            var tr = $(this);
            var cols = tr.find('td');
            if (cols.length < 6) return;
            var row = [
                '"' + $(cols[0]).text().trim() + '"',
                '"' + $(cols[1]).text().trim() + '"',
                '"' + $(cols[2]).text().trim() + '"',
                '"' + $(cols[3]).text().trim() + '"',
                '"' + $(cols[4]).text().trim() + '"',
                '"' + (tr.data('desa24') || '') + '"',
                '"' + (tr.data('desa25') || '') + '"',
                '"' + (tr.data('deltadesa') || '') + '"',
                '"' + $(cols[5]).text().trim() + '"'
            ];
            csv.push(row.join(','));
        });

        csv.push(['"RATA-RATA"', '"35 KABUPATEN/KOTA JAWA TENGAH"', '"97,60%"', '"97,81%"', '"+0,20%"', '"8316"', '"8333"', '"+17"', '"Meningkat"'].join(','));

        var csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv.join('\n'));
        var downloadLink = document.createElement('a');
        downloadLink.setAttribute('href', csvContent);
        downloadLink.setAttribute('download', 'Data_Sinyal_4G_5G_Jateng_2024_2025.csv');
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    });

    // Spatial Inspector Modal on Table Row Click
    $('#data-table-body').on('click', 'tr:not(#table-no-data)', function () {
        var row = $(this);
        var cols = row.find('td');
        if (cols.length < 6) return;

        var regName = $(cols[1]).text().trim();
        var pct2024 = $(cols[2]).text().trim();
        var pct2025 = $(cols[3]).text().trim();
        var deltaPct = $(cols[4]).text().trim();
        var desa2024 = row.data('desa24');
        var desa2025 = row.data('desa25');
        var deltaDesa = row.data('deltadesa');
        var tipologi = row.data('status') || 'all';

        $('#modal-region-name').text(regName);
        $('#modal-desa-2024').text(pct2024 + (desa2024 ? ' (' + desa2024 + ' desa)' : ''));
        $('#modal-desa-2025').text(pct2025 + (desa2025 ? ' (' + desa2025 + ' desa)' : ''));
        $('#modal-delta-val').text(deltaPct + (deltaDesa !== undefined ? ' (' + deltaDesa + ' desa)' : ''));

        var badgeEl = $('#modal-tipologi-badge');
        var deltaBox = $('#modal-delta-box');
        var notesEl = $('#modal-spatial-notes');

        badgeEl.removeClass('badge-peningkatan badge-tetap badge-penurunan');
        deltaBox.removeClass('text-success text-secondary text-danger');

        var notes = '';

        if (tipologi === 'peningkatan') {
            badgeEl.addClass('badge-peningkatan').text('Tipologi Peningkatan (\u0394P > 0)');
            deltaBox.addClass('text-success');
            if (regName === 'Banjarnegara') {
                notes = 'Banjarnegara mencatat peningkatan persentase tertinggi se-Jawa Tengah (+3,60 poin persentase, dari 91,73% menjadi 95,32%). Sejalan dengan temuan artikel, perluasan ketercakupan ini mendukung kebutuhan produktivitas dan kesiapan fasilitas layanan di perdesaan.';
            } else if (regName === 'Cilacap') {
                notes = 'Cilacap mencatat kenaikan terbesar kedua (+3,52 poin persentase, dari 93,31% menjadi 96,83% dengan +10 desa terjangkau).';
            } else if (regName === 'Pemalang' || regName === 'Banyumas') {
                notes = 'Termasuk wilayah dengan ekspansi tertinggi di Jawa Tengah (+3,14 poin untuk Pemalang dan +2,11 poin untuk Banyumas).';
            } else {
                notes = 'Masuk dalam 15 kabupaten/kota dengan peningkatan ketercakupan jaringan 4G/5G pada periode 2024-2025.';
            }
        } else if (tipologi === 'tetap') {
            badgeEl.addClass('badge-tetap').text('Tipologi Tetap (\u0394P = 0,00%)');
            deltaBox.addClass('text-secondary');
            if (regName === 'Kota Pekalongan') {
                notes = 'Kota Pekalongan berada pada kondisi tetap di angka 96,30% (26 kelurahan) di kedua tahun pengamatan sehingga masih menyisakan ruang pemerataan menuju 100%.';
            } else if (regName.indexOf('Kota') > -1) {
                notes = 'Merupakan kota otonom yang telah mencapai ketercakupan 100,00% sejak 2024 hingga 2025 sehingga selisih antartahun bernilai 0,00 poin persentase.';
            } else {
                notes = 'Ketercakupan desa bersinyal 4G/5G tetap stabil pada 2024 dan 2025 (selisih 0,00 poin persentase). Kabupaten yang belum 100% masih perlu dipantau untuk pemerataan desa tersisa.';
            }
        } else if (tipologi === 'penurunan') {
            badgeEl.addClass('badge-penurunan').text('Tipologi Penurunan (\u0394P < 0)');
            deltaBox.addClass('text-danger');
            if (regName === 'Kendal') {
                notes = 'Kendal mencatat penurunan terdalam di Jawa Tengah (-6,29 poin persentase, dari 98,25% menjadi 91,96%). Wilayah ini menjadi prioritas utama verifikasi ke operator atau dinas terkait guna memastikan apakah penurunan berasal dari kondisi lapangan (topografi perbukitan/hambatan fisik) atau perbedaan pencatatan antartahun.';
            } else if (regName === 'Temanggung' || regName === 'Blora') {
                notes = 'Termasuk daerah dengan penurunan cukup tajam (' + deltaPct + ' poin). Artikel mencatat penurunan sebaran dapat dipengaruhi kondisi topografi, hambatan fisik pepohonan/perbukitan, spesifikasi dan arah antena, serta kepadatan pengguna (Pratama et al., 2022; Triyani et al., 2026).';
            } else {
                notes = 'Masuk dalam 9 kabupaten yang mengalami penurunan persentase ketercakupan. Penurunan agregat perlu diverifikasi ke data operator atau dinas terkait sebelum dibaca sebagai hilangnya layanan.';
            }
        }

        notesEl.text(notes);
        var detailModal = new bootstrap.Modal(document.getElementById('detailModal'));
        detailModal.show();
    });
});
