// Lampgoedkoop Pro · Lighto Smart · variantkeuze en vooraf ingevulde prijsaanvraag (ontwerp, zonder backend)
(function () {
  var form = document.getElementById('order');
  if (!form) return;
  var ask = document.getElementById('ask');
  var qty = document.getElementById('qty');
  var photos = document.querySelectorAll('#buy-photo img');
  var V = {
    '1': { name: 'Lighto Smart LED-spot GU10, 1 stuk', sku: '700261' },
    '2': { name: 'Lighto Smart LED-spot GU10, 2-pack', sku: '700262' }
  };
  function update() {
    var v = form.querySelector('input[name="v"]:checked').value;
    var n = Math.max(1, parseInt(qty.value, 10) || 1);
    photos.forEach(function (img) { img.hidden = img.dataset.v !== v; });
    var subject = 'Prijsaanvraag Lighto Smart GU10 (' + V[v].sku + ')';
    var body = 'Graag ontvang ik prijs en levertijd voor ' + n + ' x ' + V[v].name + ' (art.nr. ' + V[v].sku + ').\n\nBedrijfsnaam:\nTelefoon:\n';
    ask.href = 'mailto:pro@lampgoedkoop.nl?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  form.addEventListener('change', update);
  qty.addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); ask.click(); });
  update();
})();
