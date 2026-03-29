// ============================================
// CARREGAR DADOS DO LOCALSTORAGE (DO ADMIN)
// ============================================

// Carregar adicionais
let adicionaisDisponiveis = JSON.parse(localStorage.getItem('adicionais')) || [
    { id: 1, nome: 'Carne Extra', preco: 5.00 },
    { id: 2, nome: 'Queijo Extra', preco: 3.00 },
    { id: 3, nome: 'Bacon', preco: 4.00 },
    { id: 4, nome: 'Ovo', preco: 2.00 },
    { id: 5, nome: 'Molho Caseiro', preco: 1.50 },
    { id: 6, nome: 'Geleia de Uva', preco: 2.50 }
];

// Carregar sabores de refrigerante (IMPORTANTE: mesma chave do admin!)
let saboresRefrigerante = JSON.parse(localStorage.getItem('sabores')) || [
    { id: 1, nome: 'Coca-Cola', preco: 0 },
    { id: 2, nome: 'Guaraná Antarctica', preco: 0 },
    { id: 3, nome: 'Fanta Laranja', preco: 0 },
    { id: 4, nome: 'Fanta Uva', preco: 0 },
    { id: 5, nome: 'Sprite', preco: 0 },
    { id: 6, nome: 'Coca-Cola Zero', preco: 0 }
];

// Carregar preços dos hambúrgueres do admin
let precosHamburgueres = JSON.parse(localStorage.getItem('hamburgueres')) || [];

// CARRINHO
let carrinho = [];
let hamburguerAtual = null;
let precoBaseAtual = 0;
let taxaEntregaAtual = 0;
let tipoProdutoAtual = 'hamburguer';
let saborSelecionado = null;

// ============================================
// FUNÇÃO PARA ATUALIZAR PREÇOS NA PÁGINA
// ============================================
function atualizarPrecosNaPagina() {
    // Se não houver preços salvos, não faz nada (usa os do HTML)
    if (!precosHamburgueres || precosHamburgueres.length === 0) return;

    // Atualizar cada hambúrguer na página
    precosHamburgueres.forEach(hamburguer => {
        // Procurar o card do hambúrguer pelo nome
        const cards = document.querySelectorAll('.card-hamburguer');
        cards.forEach(card => {
            const titulo = card.querySelector('h3');
            if (titulo && titulo.textContent.trim() === hamburguer.nome) {
                const precoElement = card.querySelector('.preco');
                if (precoElement) {
                    precoElement.textContent = `R$ ${Number(hamburguer.preco).toFixed(2)}`;
                }

                // Atualizar também o onclick para o novo preço
                const botao = card.querySelector('.btn-pedido');
                if (botao) {
                    // Determinar o tipo baseado no nome ou seção
                    let tipo = 'hamburguer';
                    if (hamburguer.nome.includes('Refri') || hamburguer.nome.includes('Refrigerante')) {
                        tipo = 'refrigerante';
                    }

                    botao.setAttribute('onclick', `abrirModal('${hamburguer.nome.replace(/'/g, "\\'")}', ${hamburguer.preco}, '${tipo}')`);
                }
            }
        });
    });
}

// VERIFICAR HORÁRIO DE FUNCIONAMENTO
function verificarHorario() {
    const agora = new Date();
    const hora = agora.getHours();
    const minuto = agora.getMinutes();
    const horarioAtual = hora + (minuto / 60);

    const horario = JSON.parse(localStorage.getItem('horarioFuncionamento')) || { abertura: '18:00', fechamento: '23:00' };
    const [horaAbertura, minutoAbertura] = horario.abertura.split(':').map(Number);
    const [horaFechamento, minutoFechamento] = horario.fechamento.split(':').map(Number);

    const abertura = horaAbertura + (minutoAbertura / 60);
    const fechamento = horaFechamento + (minutoFechamento / 60);

    const statusLoja = document.getElementById('statusLoja');
    const texto = statusLoja.querySelector('.texto');

    if (horarioAtual >= abertura && horarioAtual < fechamento) {
        statusLoja.className = 'status-loja aberto';
        texto.textContent = 'ABERTO AGORA - Faça seu pedido!';
    } else {
        statusLoja.className = 'status-loja fechado';
        texto.textContent = `FECHADO - Abre às ${horario.abertura}`;
    }
}

// ABRIR MODAL
function abrirModal(nome, preco, tipo = 'hamburguer') {
    // RECARREGAR DADOS DO LOCALSTORAGE SEMPRE (para pegar alterações do admin)
    adicionaisDisponiveis = JSON.parse(localStorage.getItem('adicionais')) || adicionaisDisponiveis;
    saboresRefrigerante = JSON.parse(localStorage.getItem('sabores')) || saboresRefrigerante;

    hamburguerAtual = nome;
    precoBaseAtual = preco;
    tipoProdutoAtual = tipo;
    saborSelecionado = null;

    document.getElementById('nomeHamburguer').textContent = tipo === 'refrigerante' ? `Escolher Sabor - ${nome}` : `Personalizar ${nome}`;
    document.getElementById('precoTotal').textContent = `R$ ${Number(preco).toFixed(2)}`;
    document.getElementById('observacoes').value = '';

    // Configurar visibilidade das seções baseado no tipo
    const secaoSabores = document.getElementById('secaoSabores');
    const secaoAdicionais = document.getElementById('secaoAdicionais');

    if (tipo === 'refrigerante') {
        // Mostrar seleção de sabores, esconder adicionais
        secaoSabores.style.display = 'block';
        secaoAdicionais.style.display = 'none';

        // Carregar sabores dinamicamente
        const listaSabores = document.getElementById('listaSabores');
        listaSabores.innerHTML = '';

        saboresRefrigerante.forEach(sabor => {
            const item = document.createElement('div');
            item.className = 'item-sabor';
            const precoExtra = sabor.preco > 0 ? ` (+ R$ ${Number(sabor.preco).toFixed(2)})` : '';
            item.innerHTML = `
                <label>
                    <input type="radio" name="sabor" value="${sabor.id}" data-preco="${sabor.preco || 0}" onchange="selecionarSabor('${sabor.nome}', ${sabor.preco || 0})">
                    <span>${sabor.nome}${precoExtra}</span>
                </label>
            `;
            listaSabores.appendChild(item);
        });
    } else {
        // Mostrar adicionais, esconder sabores
        secaoSabores.style.display = 'none';
        secaoAdicionais.style.display = 'block';

        // Carregar adicionais dinamicamente
        const lista = document.getElementById('listaAdicionais');
        lista.innerHTML = '';

        adicionaisDisponiveis.forEach(adicional => {
            const item = document.createElement('div');
            item.className = 'item-adicional';
            item.innerHTML = `
                <label>
                    <input type="checkbox" value="${adicional.id}" data-preco="${adicional.preco}" onchange="atualizarTotal()">
                    <span>${adicional.nome}</span>
                </label>
                <span class="preco-adicional">+ R$ ${Number(adicional.preco).toFixed(2)}</span>
            `;
            lista.appendChild(item);
        });
    }

    document.getElementById('modalPersonalizar').classList.add('ativo');
}

// SELECIONAR SABOR DO REFRIGERANTE
function selecionarSabor(nomeSabor, precoExtra = 0) {
    saborSelecionado = nomeSabor;
    // Atualizar total se o sabor tiver acréscimo
    let total = precoBaseAtual + Number(precoExtra);
    document.getElementById('precoTotal').textContent = `R$ ${total.toFixed(2)}`;
}

// ADICIONAR DIRETO AO CARRINHO (para batatas e itens sem personalização)
function adicionarDireto(nome, preco) {
    const item = {
        id: Date.now(),
        hamburguer: nome,
        precoBase: preco,

        precoTotal: preco,
        observacoes: '',
        tipo: 'simples'
    };

    carrinho.push(item);
    atualizarCarrinho();
    abrirCarrinho();

    // Feedback visual opcional
    // alert(`${nome} adicionado ao carrinho!`);
}
// FECHAR MODAL
function fecharModal() {
    document.getElementById('modalPersonalizar').classList.remove('ativo');
    saborSelecionado = null;
}

// ATUALIZAR TOTAL
function atualizarTotal() {
    let total = precoBaseAtual;
    const checkboxes = document.querySelectorAll('#listaAdicionais input[type="checkbox"]:checked');

    checkboxes.forEach(checkbox => {
        total += parseFloat(checkbox.dataset.preco);
    });

    document.getElementById('precoTotal').textContent = `R$ ${total.toFixed(2)}`;
}

// ADICIONAR AO CARRINHO
function adicionarAoCarrinho() {
    // Validação para refrigerantes
    if (tipoProdutoAtual === 'refrigerante' && !saborSelecionado) {
        alert('Por favor, selecione um sabor!');
        return;
    }

    const checkboxes = document.querySelectorAll('#listaAdicionais input[type="checkbox"]:checked');
    const adicionaisSelecionados = [];
    let precoAdicionais = 0;

    checkboxes.forEach(checkbox => {
        const adicional = adicionaisDisponiveis.find(a => a.id == checkbox.value);
        if (adicional) {
            adicionaisSelecionados.push(adicional);
            precoAdicionais += Number(adicional.preco);
        }
    });

    let nomeFinal = hamburguerAtual;
    if (tipoProdutoAtual === 'refrigerante' && saborSelecionado) {
        nomeFinal = `${hamburguerAtual} - ${saborSelecionado}`;
    }

    const item = {
        id: Date.now(),
        hamburguer: nomeFinal,
        precoBase: precoBaseAtual,
        adicionais: adicionaisSelecionados,
        precoTotal: precoBaseAtual + precoAdicionais,
        observacoes: document.getElementById('observacoes').value,
        tipo: tipoProdutoAtual,
        sabor: saborSelecionado
    };

    carrinho.push(item);
    atualizarCarrinho();
    fecharModal();

    // Abrir carrinho automaticamente
    abrirCarrinho();
}

// ATUALIZAR CARRINHO
function atualizarCarrinho() {
    const container = document.getElementById('itensCarrinho');
    container.innerHTML = '';
    let subtotal = 0;

    carrinho.forEach(item => {
        subtotal += item.precoTotal;

        const div = document.createElement('div');
        div.className = 'item-carrinho';

        let adicionaisTexto = '';
        if (item.adicionais.length > 0) {
            adicionaisTexto = `<div class="adicionais-item">+ ${item.adicionais.map(a => a.nome).join(', ')}</div>`;
        }

        let saborTexto = '';
        if (item.sabor) {
            saborTexto = `<div class="sabor-item" style="color: #ff6b00; font-size: 13px; margin-bottom: 5px;"><i class="fas fa-wine-bottle"></i> Sabor: ${item.sabor}</div>`;
        }

        let observacoesTexto = '';
        if (item.observacoes) {
            observacoesTexto = `<div style="font-size: 12px; color: #999; margin-top: 5px;">Obs: ${item.observacoes}</div>`;
        }

        div.innerHTML = `
            <h4>${item.hamburguer}</h4>
            ${saborTexto}
            ${adicionaisTexto}
            ${observacoesTexto}
            <div class="preco-item">R$ ${Number(item.precoTotal).toFixed(2)}</div>
            <button onclick="removerItem(${item.id})" class="btn-remover-item">
                <i class="fas fa-trash"></i> Remover
            </button>
        `;

        container.appendChild(div);
    });

    document.getElementById('subtotalCarrinho').textContent = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById('contadorCarrinho').textContent = carrinho.length;

    atualizarTotalComTaxa();
}

// REMOVER ITEM
function removerItem(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinho();
}

// ABRIR CARRINHO
function abrirCarrinho() {
    document.getElementById('carrinho').classList.add('ativo');
}

// FECHAR CARRINHO
function fecharCarrinho() {
    document.getElementById('carrinho').classList.remove('ativo');
}

// TOGGLE TAXA DE ENTREGA
function toggleTaxaEntrega() {
    const tipo = document.getElementById('tipoEntrega').value;
    const taxaContainer = document.getElementById('taxaEntregaContainer');
    const retiradaInfo = document.getElementById('retiradaInfo');
    const endereco = document.getElementById('enderecoCliente');

    if (tipo === 'entrega') {
        taxaContainer.style.display = 'block';
        retiradaInfo.style.display = 'none';
        endereco.required = true;
        endereco.placeholder = 'Endereço completo - Rua, número, bairro, ponto de referência';
    } else {
        taxaContainer.style.display = 'none';
        retiradaInfo.style.display = 'block';
        endereco.required = false;
        endereco.placeholder = 'Endereço completo (opcional para retirada)';
        taxaEntregaAtual = 0;
        document.getElementById('selectBairro').value = '';
        document.getElementById('valorTaxa').textContent = 'R$ 0,00';
    }

    atualizarTotalComTaxa();
}

// CALCULAR TAXA DE ENTREGA
function calcularTaxaEntrega() {
    const select = document.getElementById('selectBairro');
    const valor = parseFloat(select.value) || 0;

    taxaEntregaAtual = valor;
    document.getElementById('valorTaxa').textContent = `R$ ${valor.toFixed(2)}`;

    atualizarTotalComTaxa();
}

// ATUALIZAR TOTAL COM TAXA
function atualizarTotalComTaxa() {
    let subtotal = 0;
    carrinho.forEach(item => subtotal += item.precoTotal);

    const total = subtotal + taxaEntregaAtual;
    document.getElementById('totalComTaxa').textContent = `R$ ${total.toFixed(2)}`;
}

// FINALIZAR PEDIDO
function finalizarPedido() {
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    const nome = document.getElementById('nomeCliente').value;
    const telefone = document.getElementById('telefoneCliente').value;
    const tipoEntrega = document.getElementById('tipoEntrega').value;
    const endereco = document.getElementById('enderecoCliente').value;

    if (!nome || !telefone) {
        alert('Por favor, preencha seu nome e telefone!');
        return;
    }

    if (tipoEntrega === 'entrega') {
        if (!endereco) {
            alert('Por favor, informe o endereço de entrega!');
            return;
        }
        if (taxaEntregaAtual === 0) {
            alert('Por favor, selecione seu bairro para calcular a taxa de entrega!');
            return;
        }
    }

    // Pegar nome do bairro selecionado
    let bairroEntrega = '';
    if (tipoEntrega === 'entrega') {
        const select = document.getElementById('selectBairro');
        bairroEntrega = select.options[select.selectedIndex].text.split(' - ')[0];
    }

    // Data e hora do pedido
    const agora = new Date();
    const dataHora = agora.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    // Montar mensagem bonita e organizada
    let mensagem = `╔════════════════════════════════════╗\n`;
    mensagem += `║      🍔 SAKE HAMBURGUERIA 🍔       ║\n`;
    mensagem += `║         PEDIDO ONLINE              ║\n`;
    mensagem += `╚════════════════════════════════════╝\n\n`;

    // Informações do cliente
    mensagem += `📋 *DADOS DO CLIENTE*\n`;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n`;
    mensagem += `👤 Nome: ${nome}\n`;
    mensagem += `📞 Telefone: ${telefone}\n`;
    mensagem += `🕐 Pedido: ${dataHora}\n\n`;

    // Tipo de entrega
    mensagem += `🚚 *FORMA DE ENTREGA*\n`;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n`;
    if (tipoEntrega === 'entrega') {
        mensagem += `📦 Tipo: Delivery\n`;
        mensagem += `📍 Endereço: ${endereco}\n`;
        mensagem += `🏠 Bairro: ${bairroEntrega}\n`;
        mensagem += `💰 Taxa: R$ ${taxaEntregaAtual.toFixed(2)}\n\n`;
    } else {
        mensagem += `🏪 Tipo: Retirada no Local\n`;
        mensagem += `📍 Local: R. Alberoni Lemos, 282 - Acarape\n`;
        mensagem += `💰 Taxa: GRÁTIS\n\n`;
    }

    // Itens do pedido
    mensagem += `🛒 *ITENS DO PEDIDO*\n`;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n`;

    let subtotal = 0;
    carrinho.forEach((item, index) => {
        mensagem += `\n${index + 1}️⃣ *${item.hamburguer}*\n`;

        if (item.adicionais.length > 0) {
            mensagem += `   ➕ Adicionais: ${item.adicionais.map(a => a.nome).join(', ')}\n`;
        }

        if (item.observacoes) {
            mensagem += `   📝 Obs: ${item.observacoes}\n`;
        }

        mensagem += `   💵 Valor: R$ ${Number(item.precoTotal).toFixed(2)}\n`;
        subtotal += item.precoTotal;
    });

    // Resumo financeiro
    mensagem += `\n`;
    mensagem += `💰 *RESUMO DO PEDIDO*\n`;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n`;
    mensagem += `📊 Subtotal:     R$ ${subtotal.toFixed(2)}\n`;

    if (tipoEntrega === 'entrega') {
        mensagem += `🚚 Taxa entrega: R$ ${taxaEntregaAtual.toFixed(2)}\n`;
    }

    const totalFinal = subtotal + taxaEntregaAtual;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n`;
    mensagem += `💵 *TOTAL:*      R$ ${totalFinal.toFixed(2)}\n`;
    mensagem += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    // Agradecimento
    mensagem += `🙏 *OBRIGADO PELA PREFERÊNCIA!*\n`;
    mensagem += `⏰ Previsão de entrega: 20-60 minutos\n`;
    mensagem += `📱 Dúvidas? Ligue para nós!\n\n`;
    mensagem += `════════════════════════════════════\n`;
    mensagem += `        SAKE - HAMBURGUERIA ARTESANAL\n`;
    mensagem += `         O SABOR QUE VOCÊ MERECE 🍔\n`;
    mensagem += `════════════════════════════════════`;

    // Pegar número do WhatsApp salvo no admin
    const numeroWhatsApp = localStorage.getItem('whatsAppEstabelecimento') || '5586998233667';

    // Abrir WhatsApp
    window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`, '_blank');

    // Limpar carrinho
    carrinho = [];
    atualizarCarrinho();
    fecharCarrinho();

    // Limpar dados do cliente
    document.getElementById('nomeCliente').value = '';
    document.getElementById('telefoneCliente').value = '';
    document.getElementById('enderecoCliente').value = '';
    document.getElementById('selectBairro').value = '';
    document.getElementById('tipoEntrega').value = 'retirada';
    toggleTaxaEntrega();
}

// INICIALIZAR
window.onload = function () {
    verificarHorario();
    setInterval(verificarHorario, 60000); // Verifica a cada minuto

    // Atualizar preços dos hambúrgueres na página (do admin)
    atualizarPrecosNaPagina();

    // Inicializar visibilidade da taxa de entrega
    toggleTaxaEntrega();
};

// Fechar modal ao clicar fora
document.getElementById('modalPersonalizar').addEventListener('click', function (e) {
    if (e.target === this) {
        fecharModal();
    }
});