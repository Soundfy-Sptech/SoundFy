
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const formulario = document.getElementById("form-conta");
    const formularioSenha = document.getElementById("form-senha");
    const formularioExcluir = document.getElementById("form-excluir-conta");

    if (!formulario || !formularioSenha || !formularioExcluir) return;

    const nome = document.getElementById("conta-nome");
    const email = document.getElementById("conta-email");
    const telefone = document.getElementById("conta-telefone");
    const tipo = document.getElementById("conta-tipo");

    const statusConta = document.getElementById("conta-status");
    const statusSenha = document.getElementById("senha-status");
    const statusExcluir = document.getElementById("excluir-status");
    const aceitaEmail = document.getElementById("aceita-email-notificacoes");
    const statusEmail = document.getElementById("email-notificacoes-status");

    const token = sessionStorage.getItem("TOKEN_USUARIO");
    const mensagensStatus = new Map();

    function traduzir(chave, fallback) {
        return typeof window.t === "function"
            ? window.t(chave, fallback)
            : fallback;
    }

    function normalizarTexto(valor) {
        return String(valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLocaleLowerCase();
    }

    function traduzirTipoUsuario(valor) {
        const tipoNormalizado = normalizarTexto(valor).replace(/[_-]+/g, " ");

        if (["1", "artista"].includes(tipoNormalizado)) {
            return traduzir("configuracoes.typeArtist", "Artista");
        }

        if (["2", "produtor"].includes(tipoNormalizado)) {
            return traduzir("configuracoes.typeProducer", "Produtor");
        }

        if (tipoNormalizado === "produtor musical") {
            return traduzir("configuracoes.typeMusicProducer", "Produtor musical");
        }

        if (["produtor de eventos", "produtor eventos"].includes(tipoNormalizado)) {
            return traduzir("configuracoes.typeEventProducer", "Produtor de eventos");
        }

        return valor || "";
    }

    function atualizarTipoUsuario() {
        if (tipo && tipo.dataset.tipoOriginal) {
            tipo.value = traduzirTipoUsuario(tipo.dataset.tipoOriginal);
        }
    }

    function mostrarStatus(elemento, chave, sucesso) {
        if (!elemento) return;

        mensagensStatus.set(elemento, {
            chave: chave,
            sucesso: sucesso
        });

        elemento.textContent = traduzir(chave, chave);
        elemento.style.color = sucesso ? "#16a34a" : "#dc2626";
    }

    function atualizarMensagensStatus() {
        mensagensStatus.forEach(function (mensagem, elemento) {
            elemento.textContent = traduzir(mensagem.chave, mensagem.chave);
            elemento.style.color = mensagem.sucesso ? "#16a34a" : "#dc2626";
        });

        atualizarTipoUsuario();
    }

    function chaveErroApi(mensagem, operacao) {
        const texto = normalizarTexto(mensagem);

        const correspondencias = [
            [/conta nao encontrada|usuario nao encontrado/, "apiAccountNotFound"],
            [/nome e e-?mail sao obrigatorios|nome e email sao obrigatorios/, "apiRequiredFields"],
            [/nome ou e-?mail invalido|nome ou email invalido/, "apiInvalidNameEmail"],
            [/telefone invalido/, "apiInvalidPhone"],
            [/e-?mail ja esta sendo utilizado|email ja cadastrado|e-?mail ja cadastrado/, "apiEmailInUse"],
            [/informe a senha atual e a nova senha/, "apiPasswordRequired"],
            [/nova senha deve possuir entre 8 e 50|senha deve ter entre 8 e 50/, "apiPasswordLength"],
            [/senha atual esta incorreta|senha atual incorreta/, "apiWrongCurrentPassword"],
            [/senha incorreta/, "apiWrongDeletePassword"],
            [/informe sua senha/, "apiConfirmPassword"]
        ];

        const encontrada = correspondencias.find(function (item) {
            return item[0].test(texto);
        });

        if (encontrada) {
            return "configuracoes." + encontrada[1];
        }

        const chavesPorOperacao = {
            carregar: "apiLoadError",
            atualizar: "apiUpdateError",
            senha: "apiChangePasswordError",
            excluir: "apiDeleteError"
        };

        return "configuracoes." +
            (chavesPorOperacao[operacao] || "operationError");
    }

    async function requisicao(url, metodo, corpo, operacao) {
        const opcoes = {
            method: metodo || "GET",
            headers: {
                "Authorization": "Bearer " + sessionStorage.getItem("TOKEN_USUARIO"),
                "Content-Type": "application/json"
            }
        };

        if (corpo !== null && corpo !== undefined) {
            opcoes.body = JSON.stringify(corpo);
        }

        const resposta = await fetch(url, opcoes);
        const dados = await resposta.json().catch(function () {
            return {};
        });

        if (resposta.status === 401) {
            sessionStorage.clear();
            window.location.href = "cadastro.html";
            throw new Error("session-expired");
        }

        if (!resposta.ok) {
            const erro = new Error(dados.mensagem || "operation-error");
            erro.translationKey = chaveErroApi(dados.mensagem, operacao);
            throw erro;
        }

        return dados;
    }

    function mostrarErro(elemento, erro, operacao) {
        const chave = erro && erro.message === "session-expired"
            ? "configuracoes.sessionExpired"
            : erro && erro.translationKey
                ? erro.translationKey
                : "configuracoes." + ({
                    carregar: "apiLoadError",
                    atualizar: "apiUpdateError",
                    senha: "apiChangePasswordError",
                    excluir: "apiDeleteError"
                }[operacao] || "operationError");

        mostrarStatus(elemento, chave, false);
    }

    async function carregarConta() {
        if (!token) {
            window.location.href = "cadastro.html";
            return;
        }

        try {
            const conta = await requisicao(
                "/usuarios/minha-conta",
                "GET",
                null,
                "carregar"
            );

            nome.value = conta.nome || "";
            email.value = conta.email || "";
            telefone.value = conta.telefone || "";
            if (aceitaEmail) aceitaEmail.checked = Number(conta.aceitaEmail) === 1 || conta.aceitaEmail === true;

            tipo.dataset.tipoOriginal =
                conta.tipo_usuario || conta.tipoUsuario || "";

            atualizarTipoUsuario();

            sessionStorage.setItem("NOME_USUARIO", conta.nome || "");
            sessionStorage.setItem("EMAIL_USUARIO", conta.email || "");

            document.querySelectorAll("[data-user-name]").forEach(function (elemento) {
                elemento.textContent = conta.nome || "";
            });

            document.querySelectorAll("[data-user-initials]").forEach(function (elemento) {
                elemento.textContent = (conta.nome || "")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(function (parte) {
                        return parte.charAt(0);
                    })
                    .join("")
                    .toUpperCase();
            });

        } catch (erro) {
            mostrarErro(statusConta, erro, "carregar");
        }
    }

    if (aceitaEmail) {
        aceitaEmail.addEventListener("change", async function () {
            const novoValor = aceitaEmail.checked;
            aceitaEmail.disabled = true;
            try {
                await requisicao(
                    "/usuarios/minha-conta/notificacoes-email",
                    "PATCH",
                    { aceitaEmail: novoValor },
                    "atualizar"
                );
                if (statusEmail) statusEmail.textContent = "Preferência de e-mail atualizada.";
            } catch (erro) {
                aceitaEmail.checked = !novoValor;
                if (statusEmail) statusEmail.textContent = "Não foi possível atualizar a preferência.";
            } finally {
                aceitaEmail.disabled = false;
            }
        });
    }

    formulario.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        try {
            await requisicao(
                "/usuarios/minha-conta",
                "PUT",
                {
                    nome: nome.value,
                    email: email.value,
                    telefone: telefone.value
                },
                "atualizar"
            );

            sessionStorage.setItem("NOME_USUARIO", nome.value);
            sessionStorage.setItem("EMAIL_USUARIO", email.value);

            document.querySelectorAll("[data-user-name]").forEach(function (elemento) {
                elemento.textContent = nome.value;
            });

            document.querySelectorAll("[data-user-initials]").forEach(function (elemento) {
                elemento.textContent = nome.value
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(function (parte) {
                        return parte.charAt(0);
                    })
                    .join("")
                    .toUpperCase();
            });

            mostrarStatus(
                statusConta,
                "configuracoes.updatedSuccess",
                true
            );

        } catch (erro) {
            mostrarErro(statusConta, erro, "atualizar");
        }
    });

    formularioSenha.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const senhaAtual = document.getElementById("senha-atual");
        const senhaNova = document.getElementById("senha-nova");

        try {
            await requisicao(
                "/usuarios/minha-conta/senha",
                "PATCH",
                {
                    senhaAtual: senhaAtual.value,
                    novaSenha: senhaNova.value
                },
                "senha"
            );

            formularioSenha.reset();

            mostrarStatus(
                statusSenha,
                "configuracoes.passwordChanged",
                true
            );

        } catch (erro) {
            mostrarErro(statusSenha, erro, "senha");
        }
    });

    formularioExcluir.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const senha = document.getElementById("excluir-senha");

        if (!window.confirm(traduzir(
            "configuracoes.confirmDelete",
            "Tem certeza de que deseja excluir sua conta permanentemente?"
        ))) {
            return;
        }

        try {
            await requisicao(
                "/usuarios/minha-conta",
                "DELETE",
                { senha: senha.value },
                "excluir"
            );

            window.alert(traduzir(
                "configuracoes.accountDeleted",
                "Conta excluída com sucesso."
            ));

            sessionStorage.clear();
            window.location.href = "cadastro.html";

        } catch (erro) {
            mostrarErro(statusExcluir, erro, "excluir");
        }
    });

    if (typeof window.onLanguageReady === "function") {
        window.onLanguageReady(atualizarMensagensStatus);
    }

    carregarConta();
});
